<?php
/**
 * Goodmeet_Classroom_Client Class
 *
 * A thin client for the Google Classroom REST API.
 *
 * @package SOVLIX\GOODMEET\Classroom
 */

namespace SOVLIX\GOODMEET\Classroom;

use WP_Error;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Goodmeet_Classroom_Client' ) ) {
	/**
	 * Goodmeet_Classroom_Client Class
	 *
	 * Plain HTTPS calls with a bearer token, so no extra Google service
	 * library ships with the plugin.
	 *
	 * @since 2.1.0
	 */
	class Goodmeet_Classroom_Client {

		/**
		 * Classroom API base URL.
		 *
		 * @var string
		 */
		const BASE = 'https://classroom.googleapis.com/v1/';

		/**
		 * OAuth access token.
		 *
		 * @var string
		 */
		private $access_token;

		/**
		 * Constructor.
		 *
		 * @param string $access_token OAuth access token with Classroom scopes.
		 */
		public function __construct( $access_token ) {
			$this->access_token = (string) $access_token;
		}

		/**
		 * Classes the account teaches that are in use: active, or created and
		 * waiting for the teacher to accept them in Classroom.
		 *
		 * @return array|WP_Error List of course arrays.
		 */
		public function list_courses() {
			$courses = $this->collect(
				'courses',
				'courses',
				array(
					'teacherId' => 'me',
					'pageSize'  => 100,
				)
			);

			if ( is_wp_error( $courses ) ) {
				return $courses;
			}

			return array_values(
				array_filter(
					$courses,
					static function ( $course ) {
						return in_array( isset( $course['courseState'] ) ? $course['courseState'] : 'ACTIVE', array( 'ACTIVE', 'PROVISIONED' ), true );
					}
				)
			);
		}

		/**
		 * One class.
		 *
		 * @param string $course_id Course ID.
		 * @return array|WP_Error
		 */
		public function get_course( $course_id ) {
			return $this->request( 'GET', 'courses/' . rawurlencode( $course_id ) );
		}

		/**
		 * Students enrolled in a class, every page.
		 *
		 * @param string $course_id Course ID.
		 * @return array|WP_Error List of student arrays.
		 */
		public function list_students( $course_id ) {
			return $this->collect( 'courses/' . rawurlencode( $course_id ) . '/students', 'students', array( 'pageSize' => 100 ) );
		}

		/**
		 * Post an announcement to a class stream.
		 *
		 * @param string $course_id Course ID.
		 * @param array  $body      Announcement resource.
		 * @return array|WP_Error Created announcement.
		 */
		public function create_announcement( $course_id, $body ) {
			return $this->request( 'POST', 'courses/' . rawurlencode( $course_id ) . '/announcements', array(), $body );
		}

		/**
		 * Change the text of an announcement this app posted.
		 *
		 * Classroom lets an app patch the text only; materials cannot change after
		 * posting, so the join link lives in the text as well.
		 *
		 * @param string $course_id       Course ID.
		 * @param string $announcement_id Announcement ID.
		 * @param string $text            New text.
		 * @return array|WP_Error Updated announcement.
		 */
		public function update_announcement_text( $course_id, $announcement_id, $text ) {
			return $this->request(
				'PATCH',
				'courses/' . rawurlencode( $course_id ) . '/announcements/' . rawurlencode( $announcement_id ),
				array( 'updateMask' => 'text' ),
				array( 'text' => $text )
			);
		}

		/**
		 * Remove an announcement this app posted.
		 *
		 * @param string $course_id       Course ID.
		 * @param string $announcement_id Announcement ID.
		 * @return array|WP_Error
		 */
		public function delete_announcement( $course_id, $announcement_id ) {
			return $this->request( 'DELETE', 'courses/' . rawurlencode( $course_id ) . '/announcements/' . rawurlencode( $announcement_id ) );
		}

		/**
		 * Follow nextPageToken until every item is read.
		 *
		 * @param string $path  Endpoint path.
		 * @param string $key   Response key holding the items.
		 * @param array  $query Query arguments.
		 * @return array|WP_Error
		 */
		protected function collect( $path, $key, $query ) {
			$items = array();
			$pages = 0;

			do {
				$response = $this->request( 'GET', $path, $query );

				if ( is_wp_error( $response ) ) {
					return $response;
				}

				if ( ! empty( $response[ $key ] ) && is_array( $response[ $key ] ) ) {
					$items = array_merge( $items, $response[ $key ] );
				}

				$query['pageToken'] = isset( $response['nextPageToken'] ) ? $response['nextPageToken'] : '';
				++$pages;
			} while ( '' !== $query['pageToken'] && $pages < 20 );

			return $items;
		}

		/**
		 * Issue one authorized request.
		 *
		 * @param string     $method HTTP method.
		 * @param string     $path   Path under the API base.
		 * @param array      $query  Query arguments.
		 * @param array|null $body   JSON body.
		 * @return array|WP_Error Decoded response.
		 */
		protected function request( $method, $path, $query = array(), $body = null ) {
			if ( '' === $this->access_token ) {
				return new WP_Error( 'goodmeet_classroom_not_connected', __( 'Google is not connected.', 'goodmeet' ) );
			}

			$url  = add_query_arg( array_map( 'rawurlencode', $query ), self::BASE . $path );
			$args = array(
				'method'  => $method,
				'timeout' => 20,
				'headers' => array(
					'Authorization' => 'Bearer ' . $this->access_token,
					'Accept'        => 'application/json',
				),
			);

			if ( null !== $body ) {
				$args['headers']['Content-Type'] = 'application/json';
				$args['body']                    = wp_json_encode( $body );
			}

			$response = wp_remote_request( $url, $args );

			if ( is_wp_error( $response ) ) {
				return $response;
			}

			$status  = (int) wp_remote_retrieve_response_code( $response );
			$decoded = json_decode( wp_remote_retrieve_body( $response ), true );

			if ( $status >= 200 && $status < 300 ) {
				return is_array( $decoded ) ? $decoded : array();
			}

			$message = isset( $decoded['error']['message'] ) ? $decoded['error']['message'] : __( 'Google Classroom did not accept the request.', 'goodmeet' );

			return new WP_Error(
				'goodmeet_classroom_http_' . $status,
				$message,
				array( 'status' => $status )
			);
		}
	}
}
