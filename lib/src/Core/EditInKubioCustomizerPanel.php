<?php

namespace Kubio\Core;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class EditInKubioCustomizerPanel extends \WP_Customize_Panel {


	public function __construct( $manager, $id, $args = array() ) {

		$manager->add_section(
			"{$id}-section",
			array( 'panel' => $id )
		);

		$manager->add_control(
			"{$id}-control",
			array(
				'section'    => "{$id}-section",
				'settings'   => array(),
				'type'       => 'button',
				'capability' => 'manage_options',
			)
		);

		add_action( 'customize_controls_enqueue_scripts', array( $this, 'enqueueStyle' ) );
		parent::__construct( $manager, $id, $args );
	}

	public function enqueueStyle() {
		wp_add_inline_style(
			'customize-controls',
			'
.kubio-customizer-panel {
	margin: 15px;
	border: none !important;
}

.kubio-customizer-panel .accordion-section-title {
	cursor: default;
	border: 1px solid #ddd !important;
	box-shadow: none !important;
	padding: 12px 15px 15px;
}

.kubio-customizer-panel .accordion-section-title:after {
	display: none;
}

.kubio-customizer-panel p {
	font-weight: normal;
	font-size: 13px;
	margin: 0 0 10px 0;
}

.kubio-customizer-panel .button.button-primary svg {
	fill: currentColor;
	width: 1em;
	height: 1em;
	margin-right: 0.5em;
}

.kubio-customizer-panel .button.button-primary {
	align-items: center;
	width: 100%;
	display: flex;
	justify-content: center;
	padding: 5px 10px;
}

'
		);
	}

	protected function render() {

		$message = __( 'After installing the Kubio builder, all page contents editing will be done using the WordPress block editor instead of the Customizer.', 'kubio' );

		if ( kubio_theme_has_block_templates_support() ) {
			$message = __( 'After installing the Kubio builder, all site editing will be done using the WordPress block editor instead of the Customizer.', 'kubio' );
		}

		?>
		<li class="accordion-section kubio-customizer-panel">
			<div class="accordion-section-title">
				<p><?php echo esc_html( $message ); ?></p>
				<p><?php esc_html_e( ' Please use the button below to open the Kubio editor.', 'kubio' ); ?></p>
				<a class="button button-primary kubio-open-editor-panel-button" href="<?php echo esc_url( add_query_arg( 'page', 'kubio', admin_url( 'admin.php' ) ) ); ?>" target="_top">
					<?php kubio_print_logo_svg(); ?>
					<span><?php esc_html_e( 'Open Kubio Editor', 'kubio' ); ?></span>
				</a>
			</div>
		</li>
		<?php
	}
}
