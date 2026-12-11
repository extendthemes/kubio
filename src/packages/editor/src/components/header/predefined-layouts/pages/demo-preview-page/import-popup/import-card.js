import { forwardRef, memo, useCallback, useMemo } from '@wordpress/element';
import { RadioControl } from '@wordpress/components';
import classnames from 'classnames';
import { __ } from '@wordpress/i18n';
import { ProBadge, ProMoreOptions } from '@kubio/pro';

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

		// not selectable: the card shows what the option does, with a link to where it is
		if ( isFreeOnPro ) {
			return (
				<div className="kubio-pro-item kubio-predefined-layouts__preview-page__import-popup__card kubio-predefined-layouts__preview-page__import-popup__card--pro">
					<img
						className="kubio-predefined-layouts__preview-page__import-popup__card__image"
						src={ image }
						alt=""
					/>
					<div className="kubio-predefined-layouts__preview-page__import-popup__card__label">
						{ label }
					</div>
					<div className="kubio-predefined-layouts__preview-page__import-popup__card__description">
						{ description }
					</div>
					<ProMoreOptions
						urlArgs={ urlArgs }
						label={ __( 'Available in PRO', 'kubio' ) }
					/>
					<ProBadge item />
				</div>
			);
		}

		return (
			<Div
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
			>
				<img
					className="kubio-predefined-layouts__preview-page__import-popup__card__image"
					src={ image }
					alt=""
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
			</Div>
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
