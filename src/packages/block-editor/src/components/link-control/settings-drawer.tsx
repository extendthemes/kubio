// kubio: the strings the fork translated use the 'kubio' text domain
import {
	Button,
	__unstableMotion as motion,
	__unstableAnimatePresence as AnimatePresence,
} from '@wordpress/components';
import { chevronLeftSmall, chevronRightSmall } from '@wordpress/icons';
// kubio: no useReducedMotion and Fragment ( the reduced motion check is removed )
import { useInstanceId } from '@wordpress/compose';
import { _x, isRTL } from '@wordpress/i18n';
import type { LinkSettingsDrawerProps } from './types';

function LinkSettingsDrawer( {
	children,
	settingsOpen,
	setSettingsOpen,
}: LinkSettingsDrawerProps ) {
	// kubio start: removed the reduced motion check ( a media query subscription per link control, the inserter performance )
	const MaybeAnimatePresence = AnimatePresence;
	const MaybeMotionDiv = motion.div;
	// kubio end

	const id = useInstanceId( LinkSettingsDrawer );

	const settingsDrawerId = `link-control-settings-drawer-${ id }`;

	return (
		<>
			<Button
				__next40pxDefaultSize
				className="block-editor-link-control__drawer-toggle"
				aria-expanded={ settingsOpen }
				onClick={ () => setSettingsOpen( ! settingsOpen ) }
				icon={ isRTL() ? chevronLeftSmall : chevronRightSmall }
				aria-controls={ settingsDrawerId }
			>
				{ _x( 'Advanced', 'Additional link settings', 'kubio' ) }
			</Button>
			<MaybeAnimatePresence>
				{ settingsOpen && (
					<MaybeMotionDiv
						className="block-editor-link-control__drawer"
						hidden={ ! settingsOpen }
						id={ settingsDrawerId }
						initial="collapsed"
						animate="open"
						exit="collapsed"
						variants={ {
							open: { opacity: 1, height: 'auto' },
							collapsed: { opacity: 0, height: 0 },
						} }
						transition={ {
							duration: 0.1,
						} }
					>
						<div className="block-editor-link-control__drawer-inner">
							{ children }
						</div>
					</MaybeMotionDiv>
				) }
			</MaybeAnimatePresence>
		</>
	);
}

export default LinkSettingsDrawer;
