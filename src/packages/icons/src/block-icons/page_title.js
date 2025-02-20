import { BlockIconWrapper } from './utils/block-icon-wrapper';
import { Path, Rect } from '@wordpress/primitives';

export default (
	<BlockIconWrapper x1="24.74" y1="68.56" x2="434.31" y2="478.14">
		{ ( { gradientClassName, backgroundClassName } ) => (
			<>
				<Path
					className={ backgroundClassName }
					d="M437.29,210.91H407.43V57.8A57.86,57.86,0,0,0,349.64,0H74.71a57.87,57.87,0,0,0-57.8,57.8V454.2A57.87,57.87,0,0,0,74.71,512H404l1,0,1.18,0a89,89,0,0,0,88.92-88.92V268.7A57.86,57.86,0,0,0,437.29,210.91Z"
				/>
				<Path
					className={ gradientClassName }
					d="M437.29,241H377.37V57.8a27.76,27.76,0,0,0-27.73-27.74H74.71A27.77,27.77,0,0,0,47,57.8V454.2a27.77,27.77,0,0,0,27.74,27.74H404c.25,0,.5,0,.74,0,.49,0,1,0,1.47,0A58.93,58.93,0,0,0,465,423.08V268.7A27.76,27.76,0,0,0,437.29,241ZM77,60.12H347.31v363a58.49,58.49,0,0,0,7.55,28.8H77ZM435,423.08a28.8,28.8,0,0,1-57.6,0V271H435Z"
				/>
				<Rect
					className={ gradientClassName }
					x="191.47"
					y="220.36"
					width="134.62"
					height="25.05"
				/>
				<Rect
					className={ gradientClassName }
					x="98.36"
					y="220.36"
					width="63.78"
					height="25.05"
				/>
				<Rect
					className={ gradientClassName }
					x="98.36"
					y="334.7"
					width="227.73"
					height="25.05"
				/>
				<Path
					className={ gradientClassName }
					d="M310.72,92.94H114.6a17.56,17.56,0,0,0-17.54,17.53V158a17.56,17.56,0,0,0,17.54,17.54H310.72A17.56,17.56,0,0,0,328.25,158V110.47A17.56,17.56,0,0,0,310.72,92.94Zm-7.52,57.54H122.12V118H303.2Z"
				/>
				<Rect
					className={ gradientClassName }
					x="98.36"
					y="277.53"
					width="134.62"
					height="25.05"
				/>
				<Rect
					className={ gradientClassName }
					x="262.32"
					y="277.53"
					width="63.78"
					height="25.05"
				/>
				<Rect
					className={ gradientClassName }
					x="166.06"
					y="391.87"
					width="160.03"
					height="25.05"
				/>
				<Rect
					className={ gradientClassName }
					x="98.36"
					y="391.87"
					width="38.37"
					height="25.05"
				/>
			</>
		) }
	</BlockIconWrapper>
);
