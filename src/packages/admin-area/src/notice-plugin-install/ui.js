import domReady from '@wordpress/dom-ready';
import { installPlugin, activatePlugin } from '../demo-import';
import { __, sprintf } from '@wordpress/i18n';
import { getPluginState, pluginsStates } from '../demo-import/global';

let queueTail = Promise.resolve();
function enqueue( task ) {
	const run = queueTail.then( task, task );
	// Keep the chain alive even if a task rejects, so one failure doesn't
	// wedge the queue for everyone else.
	queueTail = run.catch( () => {} );
	return run;
}

const addButtonHandler = ( button ) => {
	const slug = button.getAttribute( 'data-suggested-plugin-slug' );
	if ( ! slug ) {
		return;
	}

	const redirectUrl = button.getAttribute( 'data-plugin-redirect' );
	const pluginLabel = button.getAttribute( 'data-plugin-label' );
	const initialButtonText = button.textContent;

	function setButtonState( state ) {
		switch ( state ) {
			case 'queued':
				button.setAttribute( 'disabled', true );
				button.setAttribute( 'inert', true );
				button.textContent = __( 'Waiting…', 'kubio' );
				break;
			case 'installing':
				button.setAttribute( 'disabled', true );
				button.setAttribute( 'inert', true );
				button.textContent = __( 'Installing…', 'kubio' );
				break;
			case 'activating':
				button.setAttribute( 'disabled', true );
				button.setAttribute( 'inert', true );
				button.textContent = __( 'Activating…', 'kubio' );
				break;
			case 'done':
				// When a redirect target is provided, turn the button into a
				// link to that plugin's page instead of a disabled label.
				if ( redirectUrl ) {
					button.removeAttribute( 'disabled' );
					button.removeAttribute( 'inert' );
					button.href = redirectUrl;
					button.textContent = pluginLabel
						? sprintf(
								// translators: %s: plugin label.
								__( 'Go to %s page', 'kubio' ),
								pluginLabel
						  )
						: __( 'Go to plugin page', 'kubio' );
				} else {
					button.setAttribute( 'disabled', true );
					button.setAttribute( 'inert', true );
					button.textContent = __( 'Plugin installed', 'kubio' );
				}
				break;
			case 'reset':
				button.removeAttribute( 'disabled' );
				button.removeAttribute( 'inert' );
				button.textContent = initialButtonText;
				break;
		}
	}

	button.addEventListener( 'click', ( event ) => {
		// Once the plugin is ready the button acts as a plain link to the
		// redirect target, so let the browser handle the navigation.
		if ( button.dataset.kubioPluginReady ) {
			return;
		}
		event.preventDefault();
		enqueue( async () => {
			const state = getPluginState( slug );

			setButtonState( 'queued' );
			try {
				switch ( state ) {
					case pluginsStates.ACTIVE:
						setButtonState( 'done' );
						button.dataset.kubioPluginReady = '1';
						return true;
					case pluginsStates.INSTALLED:
						setButtonState( 'activating' );
						await activatePlugin( slug );
						break;
					case pluginsStates.NOT_INSTALLED:
						setButtonState( 'installing' );
						await installPlugin( slug );
						setButtonState( 'activating' );
						await activatePlugin( slug );
						break;
				}

				setButtonState( 'done' );
				button.dataset.kubioPluginReady = '1';
			} catch ( e ) {
				setButtonState( 'reset' );
				// eslint-disable-next-line no-alert
				window.alert(
					__(
						'An error occurred while installing or activating the plugin.',
						'kubio'
					)
				);
				// eslint-disable-next-line no-console
				console.error( e );
			}
		} );
	} );
};

const addNoticeEvents = ( notice ) => {
	const installButtons = notice.querySelectorAll(
		'.kubio-remote-notification-buttons [data-suggested-plugin-slug]'
	);

	installButtons.forEach( addButtonHandler );
};

export const addUIEvents = () => {
	domReady( () => {
		document
			.querySelectorAll(
				'.kubio-remote-notification-wrapper[data-has-suggested-plugins]'
			)
			.forEach( addNoticeEvents );
	} );
};
