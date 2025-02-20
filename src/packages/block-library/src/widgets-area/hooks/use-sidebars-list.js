import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

const useSidebarsList = ( useNone = true ) => {
	const { sidebars } = useSelect( ( select ) => {
		const _sidebars = select( 'core' ).getSidebars();
		const options = [];
		if ( _sidebars ) {
			options.push( {
				label: __( 'Select widget area', 'kubio' ),
				value: '',
			} );
			_sidebars.forEach( ( { id, name } ) => {
				if ( id !== 'wp_inactive_widgets' ) {
					options.push( { label: name, value: id } );
				}
			} );
		}
		return {
			sidebars: options,
		};
	}, [] );
	return sidebars;
};

export { useSidebarsList };
