import { memo } from '@wordpress/element';
import { ToggleGroup } from '@kubio/controls';
import { modalPagesOptions, useModalPages } from '../pages';
import _ from 'lodash';

const ModalPagesSwitcher = memo( () => {
	const { activePage, setActivePage, initialParams } = useModalPages();

	const disabledPages = _.get( initialParams, 'disabledPages', [] );
	return (
		<div className="kubio-predefined-layouts__modal-layout__pages-switcher">
			<ToggleGroup
				value={ activePage }
				onChange={ setActivePage }
				disabledOptions={ disabledPages }
				options={ modalPagesOptions }
			/>
		</div>
	);
} );

export { ModalPagesSwitcher };
