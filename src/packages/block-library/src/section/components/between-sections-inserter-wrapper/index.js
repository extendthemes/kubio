import { applyFilters } from '@wordpress/hooks';
import { useSelect } from '@wordpress/data';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { wpVersionCompare } from '@kubio/utils';
import classnames from 'classnames';

const BetweenSectionsInserterFallback = () => <></>;
const wpOverThen6_1 = wpVersionCompare('6.2', '>=');
const BetweenSectionsInserterWrapper = ({ isHovered, clientId }) => {
	const isDefaultEditor = useSelect((select) => {
		return !(select('kubio/edit-site') || false);
	}, []);

	if (isDefaultEditor) {
		return <></>;
	}

	return (
		<>
			<dialog
				open
				className="kubio-section-between-sections-inserter-wrapper__dialog"
			>
				<InserterSide
					area="top"
					clientId={clientId}
					isHovered={isHovered}
				/>
				<InserterSide
					area="bottom"
					clientId={clientId}
					isHovered={isHovered}
				/>
			</dialog>
		</>
	);
};

const InserterSide = ({ area, clientId, isHovered: sectionIsHovered }) => {
	const BetweenSectionsInserter = applyFilters(
		'kubio.BetweenSectionsInserter',
		BetweenSectionsInserterFallback
	);

	const dropdownRef = useRef();
	const nodeInSectionRef = useRef();

	const { detectionAreaIsHovered, setDetectionAreaIsHovered } =
		useDetectionAreaIsHovered({
			nodeInSectionRef,
			area,
			sectionIsHovered,
		});

	const [, setDummyState] = useState();
	useEffect(() => {
		setDummyState(Math.random());
	}, []);

	const [dropdownIsOpened, setDropdownIsOpened] = useState(false);
	const [buttonIsHovered, setButtonIsHovered] = useState(false);
	const [actionStarted, setActionStarted] = useState(false);
	const onOpenDropdown = useCallback(() => {
		setDropdownIsOpened(true);
	}, []);
	const onCloseDropdown = useCallback(() => {
		setDropdownIsOpened(false);
	}, []);
	const showButton =
		detectionAreaIsHovered ||
		buttonIsHovered ||
		dropdownIsOpened ||
		actionStarted;

	const onActionStarted = useCallback(() => {
		setActionStarted(true);
	}, []);

	const onActionEnded = useCallback(() => {
		setActionStarted(false);
		setDetectionAreaIsHovered(false);
	}, []);
	const insertBefore = area === 'top';

	return (
		<>
			{showButton && (
				<div
					className={classnames(
						`kubio-section-between-sections-inserter-wrapper kubio-section-between-sections-inserter-wrapper--${area}`
					)}
				>
					<div className="kubio-section-between-sections-inserter__line" />
					<BetweenSectionsInserter
						insertBefore={insertBefore}
						sectionClientId={clientId}
						onMouseOver={() => setButtonIsHovered(true)}
						onMouseOut={() => setButtonIsHovered(false)}
						onDropdownOpen={onOpenDropdown}
						onDropdownClose={onCloseDropdown}
						onActionStarted={onActionStarted}
						onActionEnded={onActionEnded}
					/>
				</div>
			)}

			<div ref={nodeInSectionRef}></div>
		</>
	);
};
const errorMargin = 0;
const useDetectionAreaIsHovered = ({
	nodeInSectionRef,
	area,
	sectionIsHovered,
}) => {
	const [detectionAreaIsHovered, setDetectionAreaIsHovered] =
		useState(false);

	const timeoutRef = useRef();
	const onHideArea = useCallback(() => {
		timeoutRef.current = setTimeout(
			() => setDetectionAreaIsHovered(false),
			300
		);
	}, [setDetectionAreaIsHovered]);

	useEffect(() => {
		if (!sectionIsHovered) {
			onHideArea();
		}
	}, [sectionIsHovered]);
	//cleanup timeouts on unmount
	useEffect(() => {
		return () => {
			clearTimeout(timeoutRef.current);
		};
	}, []);

	const onCheckBottom20Percentage = useCallback(
		(event) => {
			const section = nodeInSectionRef.current?.closest('[data-kubio]');
			if (!section) {
				return false;
			}
			const sectionRect = section.getBoundingClientRect();
			if (!sectionRect) {
				return;
			}
			const mouseYFromBottom = sectionRect.bottom - event.clientY; // Mouse position relative to the section bottom
			const sectionHeight = sectionRect.height;
			const bottom20PercentHeight = sectionHeight * 0.02; // Calculate 20% of the section's height

			if (mouseYFromBottom <= bottom20PercentHeight + errorMargin) {
				if (!detectionAreaIsHovered) {
					setDetectionAreaIsHovered(true);
				}
			} else if (detectionAreaIsHovered) {
				onHideArea();
			}
		},
		[detectionAreaIsHovered, onHideArea]
	);

	const onCheckTop20Percentage = useCallback(
		(event) => {
			const section = nodeInSectionRef.current?.closest('[data-kubio]');
			if (!section) {
				return false;
			}
			const sectionRect = section.getBoundingClientRect();
			if (!sectionRect) {
				return;
			}
			const mouseY = event.clientY - sectionRect.top; // Mouse position relative to the section top
			const sectionHeight = sectionRect.height;
			const top20PercentHeight = sectionHeight * 0.02; // Calculate 20% of the section's height

			//The error margin is put there to leave enough space for overlap not flicker on off.
			if (mouseY <= top20PercentHeight + errorMargin) {
				if (!detectionAreaIsHovered) {
					setDetectionAreaIsHovered(true);
				}
			} else if (detectionAreaIsHovered) {
				onHideArea();
			}
		},
		[detectionAreaIsHovered, onHideArea]
	);

	const onMouseMove = useCallback(
		(event) => {
			if (area === 'top') {
				return onCheckTop20Percentage(event);
			}
			return onCheckBottom20Percentage(event);
		},
		[onCheckTop20Percentage, onCheckBottom20Percentage, area]
	);

	useEffect(() => {
		const section = nodeInSectionRef.current?.closest('[data-kubio]');
		if (sectionIsHovered) {
			section?.addEventListener?.('mousemove', onMouseMove);
		}
		return () => {
			section?.removeEventListener?.('mousemove', onMouseMove);
		};
	}, [onMouseMove, sectionIsHovered, nodeInSectionRef.current]);

	return {
		detectionAreaIsHovered,
		setDetectionAreaIsHovered,
	};
};

export { BetweenSectionsInserterWrapper };
