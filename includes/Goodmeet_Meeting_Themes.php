<?php
/**
 * Meeting page designs and their style settings.
 *
 * The single meeting page can be drawn by any registered design. The free
 * plugin registers Classic (the original template) and Paper; other plugins
 * add more through the `goodmeet_meeting_themes` filter. Style settings are a
 * schema (`goodmeet_meeting_style_controls`), so the settings screen shows
 * whatever controls are registered.
 *
 * @package SOVLIX\GOODMEET
 */

namespace SOVLIX\GOODMEET;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Goodmeet_Meeting_Themes' ) ) {
	/**
	 * Goodmeet_Meeting_Themes class
	 *
	 * @since 2.1.0
	 */
	class Goodmeet_Meeting_Themes {

		/**
		 * Option holding the saved design and style settings.
		 */
		const OPTION = 'goodmeet_appearance_settings';

		/**
		 * Design used when nothing else applies.
		 */
		const DEFAULT_THEME = 'classic';

		/**
		 * Constructor.
		 */
		public function __construct() {
			add_action( 'wp_enqueue_scripts', array( $this, 'enqueue' ), 10000 );
			add_filter( 'goodmeet_meeting_theme_slug', array( $this, 'preview_slug' ), 5 );
		}

		/**
		 * Registered designs, keyed by slug.
		 *
		 * @return array
		 */
		public static function get_themes() {
			$themes = array(
				'classic' => array(
					'label'       => __( 'Classic', 'goodmeet' ),
					'description' => __( 'The original GoodMeet page: content on the left, time and details in a sidebar.', 'goodmeet' ),
					'template'    => GOODMEET_INCLUDES . '/Templates/goodmeet-google-meet-singal-meeting.php',
					'style'       => GOODMEET_ASSETS . '/css/themes/classic.css',
					'preview'     => GOODMEET_ASSETS . '/img/themes/classic.jpg',
					'accent'      => '#00724A',
					'supports'    => array( 'sidebar' => true ),
				),
				'paper'   => array(
					'label'       => __( 'Paper', 'goodmeet' ),
					'description' => __( 'Clean and bright. Thumbnail and host on one side, time, join and summary on the other.', 'goodmeet' ),
					'template'    => GOODMEET_INCLUDES . '/Templates/themes/paper.php',
					'style'       => GOODMEET_ASSETS . '/css/themes/paper.css',
					'preview'     => GOODMEET_ASSETS . '/img/themes/paper.jpg',
					'accent'      => '#085DF2',
					'supports'    => array( 'sidebar' => 'left' ),
				),
			);

			/**
			 * Filters the designs the single meeting page can use.
			 *
			 * Each design: label, description, template (absolute path), style
			 * (stylesheet URL), preview (image URL for the settings screen),
			 * accent (default brand colour), supports (array: sidebar true for a
			 * right sidebar or 'left', dark, thumbnail; thumbnail defaults to true).
			 *
			 * @param array $themes Designs keyed by slug.
			 */
			$themes = apply_filters( 'goodmeet_meeting_themes', $themes );

			foreach ( $themes as $slug => $theme ) {
				if ( empty( $theme['template'] ) || ! is_array( $theme ) ) {
					unset( $themes[ $slug ] );
					continue;
				}
				$themes[ $slug ] = wp_parse_args(
					$theme,
					array(
						'label'       => $slug,
						'description' => '',
						'style'       => '',
						'preview'     => '',
						'accent'      => '#085DF2',
						'supports'    => array(),
					)
				);
				// Designs print the thumbnail unless they say otherwise.
				$themes[ $slug ]['supports'] = wp_parse_args( (array) $themes[ $slug ]['supports'], array( 'thumbnail' => true ) );
			}

			return $themes;
		}

		/**
		 * Style controls, as a schema the settings screen renders.
		 *
		 * @return array
		 */
		public static function get_controls() {
			$controls = array(
				'accent'        => array(
					'type'    => 'color',
					'label'   => __( 'Brand colour', 'goodmeet' ),
					'help'    => __( 'Used for buttons, the countdown and highlights.', 'goodmeet' ),
					'default' => '',
					'presets' => array(
						'#085DF2' => __( 'Blue', 'goodmeet' ),
						'#7C3AED' => __( 'Violet', 'goodmeet' ),
						'#0E9F6E' => __( 'Green', 'goodmeet' ),
						'#F97316' => __( 'Orange', 'goodmeet' ),
						'#E11D48' => __( 'Rose', 'goodmeet' ),
						'#EC4899' => __( 'Pink', 'goodmeet' ),
						'#06B6D4' => __( 'Cyan', 'goodmeet' ),
						'#4F46E5' => __( 'Indigo', 'goodmeet' ),
						'#0F172A' => __( 'Ink', 'goodmeet' ),
						'#475569' => __( 'Slate', 'goodmeet' ),
						'#64748B' => __( 'Steel', 'goodmeet' ),
						'#0F766E' => __( 'Teal', 'goodmeet' ),
						'#65A30D' => __( 'Lime', 'goodmeet' ),
						'#CA8A04' => __( 'Gold', 'goodmeet' ),
						'#A78BFA' => __( 'Lavender', 'goodmeet' ),
						'#B45309' => __( 'Amber', 'goodmeet' ),
					),
					'reset'   => __( 'Auto', 'goodmeet' ),
				),
				'button_shape'  => array(
					'type'    => 'choice',
					'label'   => __( 'Button shape', 'goodmeet' ),
					'default' => 'theme',
					'choices' => array(
						'theme'   => __( 'Design default', 'goodmeet' ),
						'sharp'   => __( 'Sharp', 'goodmeet' ),
						'rounded' => __( 'Rounded', 'goodmeet' ),
						'pill'    => __( 'Pill', 'goodmeet' ),
					),
				),
				'sidebar'       => array(
					'type'     => 'choice',
					'label'    => __( 'Sidebar position', 'goodmeet' ),
					'default'  => 'theme',
					'supports' => 'sidebar',
					'choices'  => array(
						'theme' => __( 'Design default', 'goodmeet' ),
						'left'  => __( 'Left', 'goodmeet' ),
						'right' => __( 'Right', 'goodmeet' ),
					),
				),
				'thumbnail'     => array(
					'type'     => 'choice',
					'label'    => __( 'Thumbnail', 'goodmeet' ),
					'help'     => __( 'The meeting featured image.', 'goodmeet' ),
					'default'  => 'show',
					'supports' => 'thumbnail',
					'choices'  => array(
						'show' => __( 'Show', 'goodmeet' ),
						'hide' => __( 'Hide', 'goodmeet' ),
					),
				),
				'header_footer' => array(
					'type'    => 'choice',
					'label'   => __( 'Site header and footer', 'goodmeet' ),
					'help'    => __( 'Each meeting can still hide them in its own settings.', 'goodmeet' ),
					'default' => 'show',
					'choices' => array(
						'show' => __( 'Show', 'goodmeet' ),
						'hide' => __( 'Hide', 'goodmeet' ),
					),
				),
			);

			/**
			 * Filters the style controls for the meeting page.
			 *
			 * Supported types: `color` (hex, may be empty) and `choice`
			 * (one of `choices` keys). `supports` names a design feature the
			 * control needs; designs without it hide the control. `depends` maps
			 * other setting keys to the value they must have for the control to
			 * show; `presets` and `reset` shape colour controls.
			 *
			 * @param array $controls Controls keyed by setting name.
			 */
			return apply_filters( 'goodmeet_meeting_style_controls', $controls );
		}

		/**
		 * Saved settings merged over defaults.
		 *
		 * @return array
		 */
		public static function get_settings() {
			$saved    = get_option( self::OPTION, array() );
			$saved    = is_array( $saved ) ? $saved : array();
			$defaults = array( 'meeting_theme' => self::DEFAULT_THEME );

			foreach ( self::get_controls() as $key => $control ) {
				$defaults[ $key ] = isset( $control['default'] ) ? $control['default'] : '';
			}

			return wp_parse_args( $saved, $defaults );
		}

		/**
		 * Clean raw input into storable settings.
		 *
		 * Unknown designs fall back to the default, colours must be hex,
		 * choices must be one of the registered keys. Unknown keys are dropped.
		 *
		 * @param array $raw Raw settings.
		 * @return array
		 */
		public static function sanitize( $raw ) {
			$raw    = is_array( $raw ) ? $raw : array();
			$themes = self::get_themes();
			$slug   = isset( $raw['meeting_theme'] ) ? sanitize_key( $raw['meeting_theme'] ) : self::DEFAULT_THEME;
			$clean  = array( 'meeting_theme' => isset( $themes[ $slug ] ) ? $slug : self::DEFAULT_THEME );

			foreach ( self::get_controls() as $key => $control ) {
				$default = isset( $control['default'] ) ? $control['default'] : '';
				$value   = isset( $raw[ $key ] ) && is_scalar( $raw[ $key ] ) ? (string) $raw[ $key ] : $default;

				if ( 'color' === $control['type'] ) {
					$value = '' === $value ? '' : sanitize_hex_color( $value );
					$value = $value ? $value : '';
				} elseif ( 'choice' === $control['type'] ) {
					$choices = isset( $control['choices'] ) ? array_map( 'strval', array_keys( $control['choices'] ) ) : array();
					$value   = in_array( $value, $choices, true ) ? $value : $default;
				} else {
					$value = sanitize_text_field( $value );
				}

				/**
				 * Filters one cleaned style value, for control types another
				 * plugin registers.
				 *
				 * @param string $value   Value after the cleaning above.
				 * @param string $raw     Raw submitted value.
				 * @param string $key     Setting key.
				 * @param array  $control Control schema.
				 */
				$clean[ $key ] = apply_filters(
					'goodmeet_meeting_style_sanitize',
					$value,
					isset( $raw[ $key ] ) && is_scalar( $raw[ $key ] ) ? (string) $raw[ $key ] : '',
					$key,
					$control
				);
			}

			return $clean;
		}

		/**
		 * Slug of the design a meeting page uses.
		 *
		 * @param int $post_id Meeting post ID.
		 * @return string
		 */
		public static function active_slug( $post_id = 0 ) {
			$settings = self::get_settings();
			$themes   = self::get_themes();
			$own      = self::meeting_slug( $post_id );

			// A meeting's own choice wins while it is registered; otherwise the site default.
			$slug = '' !== $own && isset( $themes[ $own ] ) ? $own : $settings['meeting_theme'];

			/**
			 * Filters the design used for one meeting page.
			 *
			 * @param string $slug    Meeting's design, or the site default when it has none.
			 * @param int    $post_id Meeting post ID.
			 */
			$slug = apply_filters( 'goodmeet_meeting_theme_slug', $slug, (int) $post_id );

			return isset( $themes[ $slug ] ) ? $slug : self::DEFAULT_THEME;
		}

		/**
		 * Design a meeting picked for itself, empty when it follows the site default.
		 *
		 * @param int $post_id Meeting post ID.
		 * @return string
		 */
		public static function meeting_slug( $post_id ) {
			if ( ! $post_id ) {
				return '';
			}

			$settings = maybe_unserialize( get_post_meta( (int) $post_id, 'goodmeet__meeting_settings', true ) );

			return is_array( $settings ) && ! empty( $settings['meeting_theme'] ) && is_string( $settings['meeting_theme'] ) ? sanitize_key( $settings['meeting_theme'] ) : '';
		}

		/**
		 * What the meeting form needs for its theme picker.
		 *
		 * The Settings link goes only to users who can open Settings.
		 *
		 * @return array
		 */
		public static function form_data() {
			$themes   = self::get_themes();
			$settings = self::get_settings();
			$default  = isset( $themes[ $settings['meeting_theme'] ] ) ? $settings['meeting_theme'] : self::DEFAULT_THEME;
			$choices  = array();

			foreach ( $themes as $slug => $theme ) {
				$choices[] = array(
					'value' => $slug,
					'label' => $theme['label'],
				);
			}

			return array(
				'default_label' => $themes[ $default ]['label'],
				'choices'       => $choices,
				'settings_url'  => current_user_can( 'manage_options' ) ? admin_url( 'admin.php?page=goodmeet-settings#/appearance' ) : '',
			);
		}

		/**
		 * Template file for the active design.
		 *
		 * A theme can override any design with `goodmeet/themes/{slug}.php`.
		 *
		 * @param int $post_id Meeting post ID.
		 * @return string
		 */
		public static function template( $post_id = 0 ) {
			$slug     = self::active_slug( $post_id );
			$themes   = self::get_themes();
			$override = locate_template( 'goodmeet/themes/' . $slug . '.php' );

			if ( $override ) {
				return $override;
			}

			$file = $themes[ $slug ]['template'];

			return file_exists( $file ) ? $file : $themes[ self::DEFAULT_THEME ]['template'];
		}

		/**
		 * CSS classes for a design's root element.
		 *
		 * @param string $slug Design slug.
		 * @return string
		 */
		public static function root_classes( $slug ) {
			$settings = self::get_settings();
			$themes   = self::get_themes();
			$supports = isset( $themes[ $slug ]['supports'] ) ? (array) $themes[ $slug ]['supports'] : array();
			$classes  = array( 'gm', 'gm-theme-' . $slug );

			// `supports.sidebar` is true for a design drawn with its sidebar on the right, 'left' for one drawn on the left.
			$natural = 'left' === ( isset( $supports['sidebar'] ) ? $supports['sidebar'] : '' ) ? 'left' : 'right';
			if ( ! empty( $supports['sidebar'] ) && in_array( $settings['sidebar'], array( 'left', 'right' ), true ) && $natural !== $settings['sidebar'] ) {
				$classes[] = 'gm-flip';
			}
			if ( 'theme' !== $settings['button_shape'] ) {
				$classes[] = 'gm-shape-' . $settings['button_shape'];
			}
			if ( '' !== $settings['accent'] ) {
				$classes[] = 'gm-has-accent';
			}

			return implode( ' ', array_map( 'sanitize_html_class', $classes ) );
		}

		/**
		 * Whether the site-wide setting hides the theme header and footer.
		 *
		 * @return bool
		 */
		public static function hides_header_footer() {
			$settings = self::get_settings();
			return 'hide' === $settings['header_footer'];
		}

		/**
		 * Whether the thumbnail should be shown.
		 *
		 * @return bool
		 */
		public static function shows_thumbnail() {
			$settings = self::get_settings();
			return 'hide' !== $settings['thumbnail'];
		}

		/**
		 * Lets administrators preview any design with `?goodmeet_preview_theme=slug`.
		 *
		 * @param string $slug Saved slug.
		 * @return string
		 */
		public function preview_slug( $slug ) {
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only display switch, limited to administrators.
			if ( isset( $_GET['goodmeet_preview_theme'] ) && current_user_can( 'manage_options' ) ) {
				// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- See above.
				return sanitize_key( wp_unslash( $_GET['goodmeet_preview_theme'] ) );
			}
			return $slug;
		}

		/**
		 * Button text colour that stays readable on a background colour.
		 *
		 * @param string $hex Background hex colour.
		 * @return string
		 */
		public static function readable_ink( $hex ) {
			$hex = ltrim( $hex, '#' );
			if ( 3 === strlen( $hex ) ) {
				$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
			}
			$channels  = array_map(
				static function ( $part ) {
					$value = hexdec( $part ) / 255;
					return $value <= 0.03928 ? $value / 12.92 : pow( ( $value + 0.055 ) / 1.055, 2.4 );
				},
				str_split( $hex, 2 )
			);
			$luminance = 0.2126 * $channels[0] + 0.7152 * $channels[1] + 0.0722 * $channels[2];

			// Black wins on contrast ratio above this luminance, white below it.
			return $luminance > 0.179 ? '#111111' : '#ffffff';
		}

		/**
		 * Load the active design's styles and scripts on meeting pages.
		 *
		 * @return void
		 */
		public function enqueue() {
			if ( ! is_singular( 'goodmeet_meeting' ) ) {
				return;
			}

			$post_id  = get_queried_object_id();
			$slug     = self::active_slug( $post_id );
			$themes   = self::get_themes();
			$theme    = $themes[ $slug ];
			$settings = self::get_settings();
			$handle   = 'goodmeet-theme-' . $slug;
			$deps     = array( 'goodmeet_meeting-css' );

			if ( self::DEFAULT_THEME !== $slug ) {
				wp_enqueue_style( 'goodmeet-theme-base', GOODMEET_ASSETS . '/css/themes/base.css', $deps, GOODMEET_VERSION );
				wp_enqueue_script( 'goodmeet-meeting-themes', GOODMEET_ASSETS . '/js/meeting-themes.js', array(), GOODMEET_VERSION, true );
				wp_localize_script(
					'goodmeet-meeting-themes',
					'goodmeetThemeStrings',
					array(
						'copied'  => __( 'Copied', 'goodmeet' ),
						'copy'    => __( 'Copy', 'goodmeet' ),
						'running' => __( 'Meeting is running', 'goodmeet' ),
					)
				);
				$deps = array( 'goodmeet-theme-base' );
			}

			if ( $theme['style'] ) {
				wp_enqueue_style( $handle, $theme['style'], $deps, GOODMEET_VERSION );
			} else {
				wp_register_style( $handle, false, $deps, GOODMEET_VERSION );
				wp_enqueue_style( $handle );
			}

			$vars = array();
			if ( '' !== $settings['accent'] ) {
				$vars[] = '--gm-accent:' . $settings['accent'];
				$vars[] = '--gm-accent-ink:' . self::readable_ink( $settings['accent'] );
			}
			$radius = array(
				'sharp'   => '3px',
				'rounded' => '12px',
				'pill'    => '999px',
			);
			if ( isset( $radius[ $settings['button_shape'] ] ) ) {
				$vars[] = '--gm-radius:' . $radius[ $settings['button_shape'] ];
			}

			$css = $vars ? '.gm.gm-theme-' . sanitize_html_class( $slug ) . '{' . implode( ';', $vars ) . '}' : '';

			/**
			 * Filters the inline CSS printed after the active design's stylesheet.
			 *
			 * @param string $css      CSS built from the free style settings.
			 * @param array  $settings Saved style settings.
			 * @param string $slug     Active design slug.
			 */
			$css = apply_filters( 'goodmeet_meeting_style_css', $css, $settings, $slug );

			if ( $css ) {
				wp_add_inline_style( $handle, wp_strip_all_tags( $css ) );
			}
		}
	}
}
