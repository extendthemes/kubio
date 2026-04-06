import {
	Modal,
	Button,
	CheckboxControl,
	BaseControl,
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { InlineLabeledControl, ToggleControl } from '@kubio/controls';
import { useEffect } from '@wordpress/element';
import _ from 'lodash';
import { generateSiteStructure } from '@kubio/ai';
import { useState } from '@wordpress/element';

const PageListControl = ( { pagesList, setPagesList } ) => {
	if ( _.isEmpty( pagesList ) ) {
		return <></>;
	}

	return (
		<>
			<BaseControl>
				<BaseControl.VisualLabel>
					{ __( 'The following pages will be created:', 'kubio' ) }
				</BaseControl.VisualLabel>

				{ pagesList.map( ( pageItem, index ) => {
					const { label, checked } = pageItem;
					const onChange = () => {
						const newPagesList = _.cloneDeep( pagesList );
						_.set( newPagesList, `${ index }.checked`, ! checked );
						setPagesList( newPagesList );
					};
					return (
						<BaseControl key={ index }>
							<CheckboxControl
								__nextHasNoMarginBottom
								label={ label }
								onChange={ onChange }
								checked={ checked }
							/>
						</BaseControl>
					);
				} ) }
			</BaseControl>
			<hr />
		</>
	);
};

export {
    PageListControl
}