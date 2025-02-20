import { forwardRef, memo, useCallback, useMemo } from '@wordpress/element';
import { RadioControl } from '@wordpress/components';
import classnames from 'classnames';
import { ProItem } from '@kubio/pro';

const ImportCard = memo(
	( {
		value,
		label,
		description,
		image,
		isActive,
		onClick,
		isDisabled = false,
		isFreeOnPro = false,
		urlArgs,
	} ) => {
		const radioOptions = useMemo( () => {
			return [ { label, value } ];
		}, [ label, value ] );

		const radioValue = useMemo( () => {
			return isActive ? value : null;
		}, [ isActive, value ] );

		const onCardClick = useCallback( () => {
			if ( isDisabled ) {
				return;
			}
			onClick();
		}, [ onClick, isDisabled ] );

		const Component = useMemo( () => {
			return isFreeOnPro ? ProItem : Div;
		}, [ isFreeOnPro ] );

		const componentProps = useMemo( () => {
			if ( ! isFreeOnPro ) {
				return {};
			}

			return {
				tag: Div,
				urlArgs: {
					urlArgs,
				},
			};
		}, [ isFreeOnPro ] );

		return (
			<Component
				className={ classnames(
					'kubio-predefined-layouts__preview-page__import-popup__card',
					{
						'kubio-predefined-layouts__preview-page__import-popup__card--active':
							isActive,
						'kubio-predefined-layouts__preview-page__import-popup__card--disabled':
							isDisabled,
					}
				) }
				onClick={ onCardClick }
				{ ...componentProps }
			>
				<img
					className="kubio-predefined-layouts__preview-page__import-popup__card__image"
					src={ image }
				/>

				<div className="kubio-predefined-layouts__preview-page__import-popup__card__label">
					<RadioControl
						options={ radioOptions }
						selected={ radioValue }
					/>
				</div>
				<div className="kubio-predefined-layouts__preview-page__import-popup__card__description">
					{ description }
				</div>

				{ isDisabled && (
					<div className="kubio-predefined-layouts__preview-page__import-popup__card__disabled-overlay" />
				) }
			</Component>
		);
	}
);

const Div = memo(
	forwardRef( ( { children, ...props }, ref ) => {
		return (
			<div { ...props } ref={ ref }>
				{ children }
			</div>
		);
	} )
);

export { ImportCard };
