import { CanvasIcon } from '@kubio/controls';
import { memo } from '@wordpress/element';
import { modalPagesValues, useModalPages } from '../pages';
import { __ } from '@wordpress/i18n';

/**
 * An empty soft card ( like the library cards ), with a heart in the favorites tab
 */
const EmptyIllustration = memo( () => {
	const { activePage } = useModalPages();

	return (
		<div
			className="kubio-predefined-layouts__empty-illustration"
			aria-hidden="true"
		>
			<span className="kubio-predefined-layouts__empty-illustration__image" />
			<span className="kubio-predefined-layouts__empty-illustration__line" />
			<span className="kubio-predefined-layouts__empty-illustration__line kubio-predefined-layouts__empty-illustration__line--short" />
			{ activePage === modalPagesValues.favorites && (
				<span className="kubio-predefined-layouts__empty-illustration__heart">
					<CanvasIcon name="font-awesome/heart" />
				</span>
			) }
		</div>
	);
} );

const EmptyContent = memo( ( { children } ) => {
	const content = children ? children : __( 'NO ELEMENTS FOUND', 'kubio' );

	return (
		<div className="kubio-predefined-layouts__modal-layout__list--empty-content">
			<EmptyIllustration />
			{ content }
		</div>
	);
} );

export { EmptyContent, EmptyIllustration };
