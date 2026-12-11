import { withColibriDataAutoSave, withStyledElements } from '@kubio/core';
import { compose } from '@wordpress/compose';

const Component = ( props ) => {
	const { StyledElements } = props;

	return <StyledElements.Container />;
};

const SpacerCompose = compose(
	withColibriDataAutoSave(),
	withStyledElements()
);

const Spacer = SpacerCompose( Component );
const SpacerSave = SpacerCompose( Component );

export { Spacer, SpacerSave };
