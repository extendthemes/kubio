import _ from 'lodash';
import { Background } from './background';
import { ContainerWidth } from './container-width';
import { Toolbar as RowToolbar } from '../../row/toolbar';
import { useKubioDataHelper } from '@kubio/core';

const getSectionHeader = ( children ) => {
	return _.find( children, ( dataHelper ) => {
		if ( dataHelper.getProp( 'meta.isHeader' ) ) {
			return true;
		}
	} );
};

const Toolbar = ( { dataHelper } ) => {
	const children = dataHelper.withChildren();
	const header = getSectionHeader( children );
	const firstRowClientId = _.first(
		children.filter( ( item ) => item.clientId !== header?.clientId )
	)?.clientId;

	const { dataHelper: rowDataHelper } = useKubioDataHelper( {
		clientId: firstRowClientId,
	} );

	return (
		<>
			<Background dataHelper={ dataHelper } />
			<ContainerWidth dataHelper={ dataHelper } />
			{ !! rowDataHelper && <RowToolbar dataHelper={ rowDataHelper } /> }
		</>
	);
};

export { Toolbar };
