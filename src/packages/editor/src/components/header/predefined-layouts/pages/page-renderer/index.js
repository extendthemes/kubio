import {
	Fragment,
	memo,
	useCallback,
	useMemo,
	useRef,
} from '@wordpress/element';
import { useModalPages } from './use-modal-pages';
import { LoadingOverlay } from '../../common';
import { modalPageComponentByValue } from './config';
import _ from 'lodash';
import { useOnClickOutside } from '@kubio/core';

const PageRenderer = memo( ( props ) => {
	const { activePage, onClose, showLoadingOverlay } = useModalPages();

	const ref = useRef();
	const PageComponent = useMemo( () => {
		return _.get( modalPageComponentByValue, activePage, Fragment );
	}, [ activePage ] );

	const onClickOutside = useCallback( () => {
		onClose();
	}, [ onClose ] );

	useOnClickOutside( ref, onClickOutside );

	return (
		<div
			ref={ ref }
			className="kubio-predefined-layouts__pages-container position-relative"
		>
			<PageComponent { ...props } />
			<div className="kubio-predefined-layouts__popup-slot"></div>
			{ showLoadingOverlay && <LoadingOverlay /> }
		</div>
	);
} );
export * from './use-modal-pages';
export { PageRenderer };
