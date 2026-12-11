<?php
/**
 * Security incident notice: compromised remote notification feeds (December 2026).
 *
 * Self-contained drop-in. It can be bundled in several plugins at the same time:
 * the class is defined once, every plugin registers itself, and a single notice
 * lists all of them.
 *
 * Usage, from the plugin's main file:
 *
 *     require_once __DIR__ . '/security-incident-notice/class-wporg-security-incident-notice-2026-12.php';
 *     WPOrg_Security_Incident_Notice_2026_12::register(
 *         'Kubio AI Page Builder',
 *         array( 'kubio_remote_notifications' ) // Transients that may hold the cached malicious message.
 *     );
 *
 * What it does:
 * - Deletes the registered transients only if they contain the malicious code.
 * - Looks for the attack's traces, the same evidence the Kubio incident check plugin treats as a compromise: the
 *   malicious message shown in wp-admin, the fake plugin folder, the backdoor must-use plugin or a must-use plugin /
 *   drop-in with the markers, administrators hidden from the Users screen or matching the accounts the attack creates.
 * - Shows a notice to users who can manage options, only when something was found, without saying what. Each user
 *   can dismiss it.
 *
 * Kubio's changes to wordpress.org's version:
 * - No notice when nothing was found, and no notice for what is only worth a look ( an administrator or a drop-in
 *   that is merely recent ): the incident check plugin reports those.
 * - The markers are the incident check plugin's: the attacker's domain or the loader's path.
 * - The registered transients are checked when the plugin loads in wp-admin, before the plugin's own cleanup deletes
 *   them, and a find is kept in an option until the notice is dismissed.
 * - The notice's texts are translatable in the plugin's text domain ( kubio ), and its dismiss script is printed with
 *   wp_print_inline_script_tag().
 */

defined( 'ABSPATH' ) || exit;

if ( ! class_exists( 'WPOrg_Security_Incident_Notice_2026_12' ) ) {

	final class WPOrg_Security_Incident_Notice_2026_12 {

		const DISMISS_META = 'wporg_incident_2026_12_dismissed';
		const AJAX_DISMISS = 'wporg_incident_2026_12_dismiss';
		const NONCE        = 'wporg_incident_2026_12';

		/** Indicators of compromise, the same as the Kubio incident check plugin's. */
		const IOC_MARKERS     = array( 'kiingxross', 'c-assets/loader.js' );
		const IOC_PLUGIN_DIR  = 'wp-object-cache-ext';
		const IOC_MU_PATTERN  = 'class-wp-query-filter-*.php';
		const IOC_EMAIL_HOSTS = array( 'gmail.com', 'outlook.com', 'yahoo.com', 'icloud.com' );
		const IOC_EXACT_EMAIL = 'handler24@wordpress.org';
		const IOC_DROPINS     = array( 'object-cache.php', 'advanced-cache.php', 'db.php', 'sunrise.php' );

		/** Kubio records each remote notice it shows here; the malicious one had the id 88002. */
		const SHOWN_OPTION = '_kubio_dismissable_notices';
		const SHOWN_KEY    = 'kubio-remote-notice-88002';

		const SCAN_TRANSIENT = 'wporg_incident_2026_12_scan';
		const SCAN_TTL       = 15 * MINUTE_IN_SECONDS;

		/** The incident page and the support address the notice points to. */
		const INCIDENT_URL  = 'https://kubiobuilder.com/security-incident-dec-5th/';
		const SUPPORT_EMAIL = 'support@kubiobuilder.com';

		/** Keys of the deleted transients that held the malicious message. */
		const EXPOSED_OPTION = 'wporg_incident_2026_12_exposed';

		/** @var string[] Names of the plugins that registered the notice. */
		private static $plugins = array();

		/** @var string[] Transient keys that may hold the malicious message. */
		private static $transients = array();

		/** @var bool */
		private static $booted = false;

		/**
		 * Registers a plugin as affected. Call it once per plugin, on load.
		 *
		 * @param string   $plugin_name Human-readable plugin name.
		 * @param string[] $transients  Transient keys where the plugin caches remote notifications.
		 */
		public static function register( $plugin_name, $transients = array() ) {
			self::$plugins[ $plugin_name ] = $plugin_name;
			foreach ( (array) $transients as $key ) {
				self::$transients[ $key ] = $key;
			}

			// now, before the plugin's own cleanup deletes the cached notifications
			if ( is_admin() ) {
				$cleaned = self::clean_cached_payload();
				if ( $cleaned ) {
					$exposed = (array) get_option( self::EXPOSED_OPTION, array() );
					update_option( self::EXPOSED_OPTION, array_values( array_unique( array_merge( $exposed, $cleaned ) ) ), false );
				}
			}

			if ( self::$booted ) {
				return;
			}
			self::$booted = true;

			add_action( 'admin_init', array( __CLASS__, 'handle_request' ) );
			add_action( 'admin_notices', array( __CLASS__, 'render' ) );
			add_action( 'network_admin_notices', array( __CLASS__, 'render' ) );
			add_action( 'wp_ajax_' . self::AJAX_DISMISS, array( __CLASS__, 'ajax_dismiss' ) );
		}

		private static function user_can_see() {
			return current_user_can( 'manage_options' );
		}

		/**
		 * Handles the no-JS dismiss link.
		 */
		public static function handle_request() {
			if ( empty( $_GET['wporg_incident_2026_12'] ) || ! self::user_can_see() ) {
				return;
			}
			check_admin_referer( self::NONCE );

			$action = sanitize_key( wp_unslash( $_GET['wporg_incident_2026_12'] ) );
			if ( 'dismiss' === $action ) {
				update_user_meta( get_current_user_id(), self::DISMISS_META, time() );
			}

			wp_safe_redirect( remove_query_arg( array( 'wporg_incident_2026_12', '_wpnonce' ) ) );
			exit;
		}

		public static function ajax_dismiss() {
			check_ajax_referer( self::NONCE );
			if ( ! self::user_can_see() ) {
				wp_send_json_error( null, 403 );
			}
			update_user_meta( get_current_user_id(), self::DISMISS_META, time() );
			wp_send_json_success();
		}

		/**
		 * Deletes registered transients that still hold the malicious message.
		 *
		 * @return string[] Keys that were deleted.
		 */
		private static function clean_cached_payload() {
			$deleted = array();
			foreach ( self::$transients as $key ) {
				$value = get_transient( $key );
				if ( false !== $value && self::is_malicious( maybe_serialize( $value ) ) ) {
					delete_transient( $key );
					$deleted[] = $key;
				}
			}
			return $deleted;
		}

		/**
		 * Any of the attack's traces on the site. Cached for a few minutes.
		 */
		private static function has_traces() {
			$cached = get_site_transient( self::SCAN_TRANSIENT );
			if ( false !== $cached ) {
				return 'yes' === $cached;
			}

			$shown = get_option( self::SHOWN_OPTION );
			$found = ( is_array( $shown ) && isset( $shown[ self::SHOWN_KEY ] ) )
				|| file_exists( trailingslashit( WP_PLUGIN_DIR ) . self::IOC_PLUGIN_DIR )
				|| self::has_suspicious_file()
				|| self::has_suspicious_admin();

			set_site_transient( self::SCAN_TRANSIENT, $found ? 'yes' : 'no', self::SCAN_TTL );
			return $found;
		}

		/**
		 * The backdoor must-use plugin by its name, or a must-use plugin ( hidden ones too ) or drop-in with a marker.
		 */
		private static function has_suspicious_file() {
			$files = array();
			if ( is_dir( WPMU_PLUGIN_DIR ) ) {
				$it = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( WPMU_PLUGIN_DIR, FilesystemIterator::SKIP_DOTS ) );
				foreach ( $it as $file ) {
					if ( $file->isFile() ) {
						$files[] = $file->getPathname();
					}
				}
			}
			foreach ( self::IOC_DROPINS as $dropin ) {
				if ( file_exists( WP_CONTENT_DIR . '/' . $dropin ) ) {
					$files[] = WP_CONTENT_DIR . '/' . $dropin;
				}
			}

			foreach ( $files as $path ) {
				$is_mu = 0 === strpos( $path, WPMU_PLUGIN_DIR );
				if ( ( $is_mu && fnmatch( self::IOC_MU_PATTERN, basename( $path ) ) ) || self::file_is_malicious( $path ) ) {
					return true;
				}
			}
			return false;
		}

		private static function file_is_malicious( $path ) {
			// phpcs:disable WordPress.PHP.NoSilencedErrors.Discouraged, WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a local file that may be unreadable.
			if ( @filesize( $path ) > 5 * MB_IN_BYTES ) {
				return false;
			}
			$content = @file_get_contents( $path );
			// phpcs:enable
			return is_string( $content ) && self::is_malicious( $content );
		}

		/**
		 * An administrator hidden from the Users screen, or matching the accounts the attack creates.
		 *
		 * Read straight from the tables: the backdoor hides its account from WP_User_Query.
		 */
		private static function has_suspicious_admin() {
			global $wpdb;

			// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- must bypass WP_User_Query; cached by has_traces().
			$rows = $wpdb->get_results(
				$wpdb->prepare(
					"SELECT u.ID, u.user_login, u.user_email
					FROM {$wpdb->users} u
					INNER JOIN {$wpdb->usermeta} m ON m.user_id = u.ID
					WHERE m.meta_key = %s AND m.meta_value LIKE %s",
					$wpdb->get_blog_prefix() . 'capabilities',
					'%' . $wpdb->esc_like( '"administrator"' ) . '%'
				)
			);
			if ( ! $rows ) {
				return false;
			}

			$visible = array_map(
				'intval',
				get_users(
					array(
						'role'   => 'administrator',
						'fields' => 'ID',
					)
				)
			);

			foreach ( $rows as $user ) {
				if ( ! in_array( (int) $user->ID, $visible, true ) || self::matches_attack_pattern( $user->user_login, $user->user_email ) ) {
					return true;
				}
			}
			return false;
		}

		/** Logins of 6 to 9 characters with "<login><2 digits>@<free mail>", or the one fixed address. */
		private static function matches_attack_pattern( $login, $email ) {
			$email = strtolower( $email );
			if ( self::IOC_EXACT_EMAIL === $email ) {
				return true;
			}
			$parts = explode( '@', $email );
			if ( 2 !== count( $parts ) || ! in_array( $parts[1], self::IOC_EMAIL_HOSTS, true ) ) {
				return false;
			}
			$login = strtolower( $login );
			$len   = strlen( $login );
			return $len >= 6 && $len <= 9 && (bool) preg_match( '/^' . preg_quote( $login, '/' ) . '[0-9]{2}$/', $parts[0] );
		}

		/**
		 * Holds one of the markers. Serialized, not JSON: JSON escapes "/" and would hide the loader's path.
		 */
		private static function is_malicious( $text ) {
			foreach ( self::IOC_MARKERS as $marker ) {
				if ( false !== stripos( $text, $marker ) ) {
					return true;
				}
			}
			return false;
		}

		public static function render() {
			if ( ! self::user_can_see() || empty( self::$plugins ) ) {
				return;
			}

			if ( get_user_meta( get_current_user_id(), self::DISMISS_META, true ) ) {
				return;
			}

			// nothing found: no notice
			$exposed = get_option( self::EXPOSED_OPTION );
			if ( ! $exposed && ! self::has_traces() ) {
				return;
			}

			$id          = 'wporg-incident-2026-12';
			$plugin_list = implode( ', ', self::$plugins );
			$nonce_url   = function ( $action ) {
				return wp_nonce_url( add_query_arg( 'wporg_incident_2026_12', $action ), self::NONCE );
			};
			?>
			<div id="<?php echo esc_attr( $id ); ?>" class="notice notice-warning is-dismissible">
				<h2 style="margin:.8em 0 .4em;">
					<?php echo esc_html__( 'Security notice: please check your site', 'kubio' ); ?>
				</h2>

				<p>
					<?php
					printf(
						/* translators: %s: the names of the plugins that showed the compromised messages. */
						esc_html__( 'The service that %s used to display messages in the dashboard was compromised and delivered malicious code. If an administrator opened the dashboard while that message was cached on this site, the code ran in their browser with their permissions. This version of the plugin no longer loads messages from that service.', 'kubio' ),
						'<strong>' . esc_html( $plugin_list ) . '</strong>'
					);
					?>
				</p>

				<?php if ( $exposed ) : ?>
					<p><?php echo esc_html__( 'A cached copy of the malicious message was found on this site and has been removed.', 'kubio' ); ?></p>
				<?php endif; ?>

				<p><strong><?php echo esc_html__( 'What to do now:', 'kubio' ); ?></strong></p>
				<ol style="margin-left:2em;">
					<li>
						<?php
						printf(
							/* translators: %s: a link to the incident page, with the text "here". */
							esc_html__( 'Please check the dedicated incident page on the Kubio website %s.', 'kubio' ),
							'<a href="' . esc_url( self::INCIDENT_URL ) . '" target="_blank" rel="noopener noreferrer">' . esc_html__( 'here', 'kubio' ) . '</a>'
						);
						?>
					</li>
					<li><?php echo esc_html__( 'Install and run the checker plugin we created. You can download it from the incident page.', 'kubio' ); ?></li>
					<li>
						<?php
						printf(
							/* translators: %s: the support email address, as a link. */
							esc_html__( 'You can also contact our team at %s and we can check your website for you.', 'kubio' ),
							'<a href="' . esc_url( 'mailto:' . self::SUPPORT_EMAIL ) . '">' . esc_html( self::SUPPORT_EMAIL ) . '</a>'
						);
						?>
					</li>
				</ol>

				<p><a href="<?php echo esc_url( $nonce_url( 'dismiss' ) ); ?>"><?php echo esc_html__( 'Dismiss this notice', 'kubio' ); ?></a></p>
			</div>
			<?php
			$script = sprintf(
				'( function () {
					var notice = document.getElementById( %1$s );
					if ( ! notice ) { return; }
					notice.addEventListener( \'click\', function ( e ) {
						if ( ! e.target.closest( \'.notice-dismiss\' ) ) { return; }
						var body = new URLSearchParams( { action: %2$s, _ajax_nonce: %3$s } );
						fetch( %4$s, { method: \'POST\', credentials: \'same-origin\', body: body } );
					} );
				} )();',
				wp_json_encode( $id ),
				wp_json_encode( self::AJAX_DISMISS ),
				wp_json_encode( wp_create_nonce( self::NONCE ) ),
				wp_json_encode( admin_url( 'admin-ajax.php' ) )
			);
			wp_print_inline_script_tag( $script );
		}
	}
}
