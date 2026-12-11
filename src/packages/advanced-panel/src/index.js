import { STORE_KEY } from '@kubio/constants';
import {
	AncestorNotice,
	ControlNotice,
	GutentagSelectControl,
	LinkedNotice,
} from '@kubio/controls';
import {
	DataHelperDefaultOptionsContext,
	KubioBlockContext,
	getBlockAncestor,
	getBlockDefaultElement,
	getBlockElements,
	useAncestorContext,
	useDataHelperDefaultOptionsContext,
	useKubioDataHelper,
} from '@kubio/core';
import {
	AdvancedInspectorControls,
	BlockInspectorTopControls,
} from '@kubio/inspectors';
import { Log } from '@kubio/log';
import { StylesEnum } from '@kubio/style-manager';
import { PanelBody } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { select as storeSelect, useSelect } from '@wordpress/data';
import { useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';

import { hasBlockSupport } from '@wordpress/blocks';
import { StatesControl, getAvailableElementStates } from './states-control';

import { UpgradeToPro, getStringValueWithId } from '@kubio/pro';

let AdvancedPanelControls = () => (
	<UpgradeToPro
		title={ getStringValueWithId( 'pro.advancedPanel.title' ) }
		message={ getStringValueWithId( 'pro.advancedPanel.msg' ) }
		urlArgs={ { source: 'sidebar-advanced', content: 'advanced' } }
	/>
);


const AdvancedInspectorPanel = ( props ) => {
	useSelect(
		( select ) =>
			select( STORE_KEY ) ? select( STORE_KEY ).isGutentagDebug() : false,
		[]
	);

	return (
		<AdvancedInspectorControls clientId={ props.clientId }>
			<AdvancedPanelControls { ...props } />
		</AdvancedInspectorControls>
	);
};

const withInspectorControlsAdvancedPanel = createHigherOrderComponent(
	( BlockEdit ) => {
		return ( props ) => {
			const blockSupportsAncestor = getBlockAncestor( props?.name );
			const { ancestor } = useAncestorContext();

			// the same object while the ancestor is the same: a new one gave the blocks inside this one a new context
			// value on each render, and all of them rendered again ( a notice, the editor ready on load, a change in a
			// section rendered every block in it )
			const overwrite = useMemo( () => {
				let defaultOptions = {};
				if (
					blockSupportsAncestor &&
					ancestor === blockSupportsAncestor
				) {
					defaultOptions = {
						ancestor,
					};
				}

				if ( blockSupportsAncestor ) {
					defaultOptions.inheritedAncestor = blockSupportsAncestor;
				}

				return {
					defaultOptions,
				};
			}, [ blockSupportsAncestor, ancestor ] );

			const defaultsValue =
				useDataHelperDefaultOptionsContext( overwrite );

			// console.error('defaultsValue ->', defaultsValue);
			return (
				<DataHelperDefaultOptionsContext.Provider
					value={ defaultsValue }
				>
					<BlockEdit { ...props } />
					{ props.isSelected && (
						<>
							<AdvancedInspectorPanel { ...props } />
							<BlockInspectorTopControls>
								<LinkedNotice { ...props } />
								<AncestorNotice />
							</BlockInspectorTopControls>
						</>
					) }
				</DataHelperDefaultOptionsContext.Provider>
			);
		};
	},
	'withInspectorControlsAdvancedPanel'
);

export {
	AdvancedInspectorPanel,
	StatesControl,
	withInspectorControlsAdvancedPanel,
};
