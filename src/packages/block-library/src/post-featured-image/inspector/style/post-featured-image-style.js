import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
	BoxShadowWithPath,
	BordersAndRadiusWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { withColibriDataAutoSave, WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../elements';
import _ from 'lodash';

const Panel = ( { computed } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.CONTAINER,
	};

	return (
		<KubioPanelBody title={ __( 'Featured image', 'kubio' ) }>
			<BordersAndRadiusWithPath path={ 'border' } { ...commonOptions } />
			<BoxShadowWithPath path={ 'boxShadow' } { ...commonOptions } />
		</KubioPanelBody>
	);
};

const useComputed = ( dataHelper ) => {};

const PanelWithData = withColibriDataAutoSave( useComputed )( Panel );

export default PanelWithData;
