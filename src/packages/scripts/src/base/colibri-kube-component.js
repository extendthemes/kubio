import Colibri from './colibri';

export default class ColibriFrontComponent {
	static componentName() {
		throw new TypeError( 'name getter should be implemented' );
	}

	constructor( element, options ) {
		this.$ = jQuery;
		this.namespace = this.constructor.componentName();
		this.utils = new Colibri.Utils();
		this.detect = new Colibri.Detect();
		this.init();
		Colibri.apply( this, [ element, options ] );
		Colibri.extendClassInstance( this );
		this.beforeStart();
		this.start();

		return this;
	}

	init() {}
	beforeStart() {}

	isCustomizerPreview() {
		return Colibri.isCustomizerPreview();
	}

	isBlockEditor() {
		return Colibri.isBlockEditor();
	}

	restart() {}
	start() {}
}
