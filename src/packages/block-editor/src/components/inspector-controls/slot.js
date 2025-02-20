/**
 * WordPress dependencies
 */
import { __unstableMotionContext as MotionContext } from '@wordpress/components';
import warning from '@wordpress/warning';
/**
 * Internal dependencies
 */
import { useContext, useMemo } from '@wordpress/element';
import { useKubioSlotHasFills } from '../../fixers/use-kubio-slot-has-fills';
import BlockSupportSlotContainer from './block-support-slot-container';
import BlockSupportToolsPanel from './block-support-tools-panel';
import groups from './groups';

export default function InspectorControlsSlot( {
	__experimentalGroup,
	group = 'default',
	label,
	fillProps,
	...props
} ) {
	const Slot = groups[ group ]?.Slot;
	const hasFills = useKubioSlotHasFills( Slot?.__unstableName );

	let motionContextValue;
	//For before 6.4
	if ( MotionContext ) {
		// eslint-disable-next-line react-hooks/rules-of-hooks
		motionContextValue = useContext( MotionContext );
	}

	const computedFillProps = useMemo( () => {
		const result = {
			...( fillProps ?? {} ),
			forwardedContext: [ ...( fillProps?.forwardedContext ?? [] ) ],
		};
		if ( MotionContext ) {
			result.forwardedContext.push( [
				MotionContext.Provider,
				{ value: motionContextValue },
			] );
		}

		return result;
	}, [ fillProps, motionContextValue ] );

	if ( ! Slot ) {
		warning( `Unknown InspectorControls group "${ group }" provided.` );
		return null;
	}
	if ( ! hasFills ) {
		return null;
	}

	if ( label ) {
		return (
			<BlockSupportToolsPanel group={ group } label={ label }>
				<BlockSupportSlotContainer
					{ ...props }
					fillProps={ computedFillProps }
					Slot={ Slot }
				/>
			</BlockSupportToolsPanel>
		);
	}

	return (
		<Slot { ...props } fillProps={ computedFillProps } bubblesVirtually />
	);
}
