/**
 * Entry point for the Get Started page.
 *
 * Its own bundle, built by webpack.getstarted.js. The page shares no code with
 * the admin app - no router, no context provider, no settings state - so
 * bundling it alongside them would only make both larger, and a headline change
 * would force a rebuild of a 2.4MB file.
 */

import React from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';
import './get-started.css';

document.addEventListener( 'DOMContentLoaded', function () {
	const container = document.getElementById( 'gmt-get-started-root' );

	if ( ! container ) {
		return;
	}

	createRoot( container ).render( <App /> );
} );
