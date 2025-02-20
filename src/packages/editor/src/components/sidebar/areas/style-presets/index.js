import { __ } from '@wordpress/i18n';
import SubSidebarArea from '../../subsidebar-area';
import { TypographyPresetsWithPanel } from './typography-presets';
import { ColorSchemePresetsWithPanel } from './color-scheme-presets';
import { StylePresetsIcon } from '@kubio/icons';
import { Icon } from '@wordpress/icons';
import { Button } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
import _ from 'lodash';
import { memo, useEffect, useState } from '@wordpress/element';

const StylePresetsArea = ( { parentAreaIdentifier } ) => {
	const AREA_IDENTIFIER = `${ parentAreaIdentifier }/style-presets`;

	const title = __( 'Style Presets', 'kubio' );
	return (
		<>
			<SubSidebarArea
				title={
					<span className="kubio-sidebar-panel-with-icon__title">
						<Icon icon={ StylePresetsIcon } />
						<span>{ title }</span>
					</span>
				}
				areaIdentifier={ AREA_IDENTIFIER }
			>
				<ContentWrapper AREA_IDENTIFIER={ AREA_IDENTIFIER } />
			</SubSidebarArea>
		</>
	);
};
const ContentWrapper = memo( ( { AREA_IDENTIFIER } ) => {
	const openedSidebar = useSelect( ( select ) => {
		return select( STORE_KEY )
			?.getEditorOpenedSidebar()
			?.replace( 'kubio/edit-site/sidebar/', '' );
	}, [] );

	const stylePresetsIsOpened = AREA_IDENTIFIER === openedSidebar;

	if ( ! stylePresetsIsOpened ) {
		return <></>;
	}

	return <Content />;
} );
const Content = memo( () => {
	return (
		<div className="kubio-style-preset-panel__container">
			<ColorSchemePresetsWithPanel />
			<TypographyPresetsWithPanel />
		</div>
	);
} );

export { StylePresetsArea };
