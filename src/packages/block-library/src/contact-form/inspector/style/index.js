import { StyleInspectorControls } from '@kubio/inspectors';
import FormContainer from './form-container';
import Labels from './labels';
import Fields from './fields';
import SubmitButton from './submit-button';
import Notices from './notices';
import ValidationErrors from './validation-errors';

const Style = () => {
	return (
		<StyleInspectorControls>
			<FormContainer />
			<Labels />
			<Fields />
			<SubmitButton />
			<Notices />
			<ValidationErrors />
		</StyleInspectorControls>
	);
};

export { Style };
