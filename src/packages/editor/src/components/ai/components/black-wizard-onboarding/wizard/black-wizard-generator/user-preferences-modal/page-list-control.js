import { CheckboxControl, BaseControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';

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

export { PageListControl };
