import { BaseControl, Button } from '@wordpress/components';
import { useCallback } from '@wordpress/element';
import { DISABLE_TRY_ONLY, getStringValueWithId } from './strings-by-id';
import { upgradeToPro, tryOnline } from './utils';

let isFreeBuild = true;


const UpgradeToPro = ( {
	urlArgs = {},
	title = null,
	message = null,
	btnUpgradeClassName = '',
} ) => {
	const onClickUpgrade = useCallback(
		( event ) => {
			event.preventDefault();
			upgradeToPro( urlArgs );
		},
		[ urlArgs ]
	);
	const onClickTry = useCallback(
		( event ) => {
			event.preventDefault();
			tryOnline( urlArgs );
		},
		[ urlArgs ]
	);

	if ( ! isFreeBuild ) {
		return <></>;
	}
	return (
		<BaseControl className="kubio-feature-upgrade-to-pro">
			<div className={ 'upgrade-to-pro__content' }>
				{ title && <p className="upgrade-to-pro__title">{ title }</p> }
				<p className="label-title">
					{ message || getStringValueWithId( 'pro.try.msg' ) }
				</p>
				<div className="upgrade-to-pro__content-buttons">
					<Button
						className={ `btn-upgrade ${ btnUpgradeClassName }` }
						onMouseUp={ onClickUpgrade }
					>
						{ getStringValueWithId( 'pro.upgrade.label' ) }
					</Button>
					{ ! DISABLE_TRY_ONLY && (
						<Button
							className={ 'btn-try' }
							onMouseUp={ onClickTry }
						>
							{ getStringValueWithId( 'pro.try.label' ) }
						</Button>
					) }
				</div>
			</div>
		</BaseControl>
	);
};

export { UpgradeToPro };
