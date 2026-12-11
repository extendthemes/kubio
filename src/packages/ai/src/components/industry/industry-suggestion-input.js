import { _x, sprintf } from '@wordpress/i18n';
import {
	useMemo,
	useState,
	useRef,
	useCallback,
	useEffect,
} from '@wordpress/element';
import { Spinner } from '@wordpress/components';
import { SuggestionsInput } from '@kubio/controls';
import { generateId } from '@kubio/utils';

const multiPageDefaultIndustries = [
	_x( 'Agency', 'business industry', 'kubio' ),
	_x( 'Local business', 'business industry', 'kubio' ),
	_x( 'Non-profit', 'business industry', 'kubio' ),
	_x( 'Spa', 'business industry', 'kubio' ),
	_x( 'Gym', 'business industry', 'kubio' ),
	_x( 'Dentist', 'business industry', 'kubio' ),
	_x( 'Entrepreneur', 'business industry', 'kubio' ),
	_x( 'Event', 'business industry', 'kubio' ),
	_x( 'SaaS', 'business industry', 'kubio' ),
	_x( 'Restaurant', 'business industry', 'kubio' ),
];

const cachedResultsBySearch = {};
const fetchURL =
	'https://business-types-search.espressowp.com/embedding/get?query=%s&locale=%s&limit=0.8&version=2';

const IndustrySuggestionsInput = ( {
	value,
	onChange,
	locale = 'en_US',
	websiteType,
	allowCustomIndustries = true,
	placeholder,
} ) => {
	const defaultIndustries = useMemo( () => {
		let industries = [];
		switch ( websiteType ) {
			// case WEBSITE_TYPES.BLOG:
			// 	industries = blogIndustries;
			// 	break;
			// case WEBSITE_TYPES.SHOP:
			// 	industries = shopIndustries;
			// 	break;
			default:
				industries = multiPageDefaultIndustries;
				break;
		}
		return industries.map( ( item ) => ( { value: item, label: item } ) );
	}, [ websiteType ] );
	const ref = useRef();
	const [ options, setOptions ] = useState( defaultIndustries );
	const [ isLoading, setIsLoading ] = useState( false );
	const [ localValue, setLocalValueInternal ] = useState( value );

	const localValueRef = useRef( localValue );
	const setLocalValue = useCallback( ( newValue ) => {
		localValueRef.current = newValue;
		setLocalValueInternal( newValue );
	}, [] );
	const initialValueOnFocusRef = useRef( '' );
	const typedRef = useRef( false );
	const displayedOptions = useMemo( () => {
		let optionsList = [];
		if ( allowCustomIndustries ) {
			optionsList.push( {
				value: localValue,
				label: localValue,
				isCurrent: true,
			} );
		}

		if ( isLoading ) {
			optionsList = [
				...optionsList,
				{
					isLoading: true,
					isDisabled: true,
				},
			];
		} else if ( ! localValue ) {
			optionsList = defaultIndustries;
		} else {
			optionsList = [ ...optionsList, ...options ];
		}

		return optionsList;
	}, [ isLoading, localValue, options, allowCustomIndustries ] );

	const currentRequestRef = useRef( null );
	const debounceFetchTimeoutRef = useRef( false );
	const updateSuggestions = useCallback(
		async ( nextValue ) => {
			if ( cachedResultsBySearch[ nextValue ] ) {
				setOptions( cachedResultsBySearch[ nextValue ] );
				return;
			}
			setIsLoading( true );
			clearTimeout( debounceFetchTimeoutRef.current );
			debounceFetchTimeoutRef.current = setTimeout( async () => {
				try {
					const currentReqId = generateId();
					currentRequestRef.current = currentReqId;
					const url = sprintf(
						fetchURL,
						encodeURIComponent( nextValue ),
						encodeURIComponent( locale )
					);

					const response = await fetch( url );

					if ( ! response.ok ) {
						throw new Error( 'Failed to fetch industries' );
					}
					const json = await response.json();

					const nextOptions = json.result
						.filter( ( i ) => i.name !== nextValue )
						.slice( 0, 9 )
						.map( ( item ) => ( {
							value: item.name,
							label: item.name,
						} ) );

					if ( currentReqId === currentRequestRef.current ) {
						setOptions( nextOptions );
						cachedResultsBySearch[ nextValue ] = nextOptions;
					}
				} catch ( e ) {
					// eslint-disable-next-line no-console
					console.error( e );
				} finally {
					setIsLoading( false );
				}
			}, 400 );
		},
		[ locale ]
	);
	useEffect( () => {
		return () => {
			clearTimeout( debounceFetchTimeoutRef.current );
		};
	}, [] );

	const onInputChange = useCallback(
		( nextValue, shouldFetch = true, onClickSuggestion = false ) => {
			setLocalValue( nextValue );
			if ( ! onClickSuggestion ) {
				typedRef.current = true;
			}
			if ( shouldFetch && nextValue.length ) {
				updateSuggestions( nextValue );
			} else {
				setOptions( defaultIndustries );
			}

			onChange( nextValue );
		},
		[ onChange, updateSuggestions ]
	);

	const onFocus = useCallback( () => {
		const suggestionsAreShown = ref.current?.getShowSuggestions();
		if ( ! suggestionsAreShown ) {
			initialValueOnFocusRef.current = value;
		}
	}, [ value ] );

	const onBlur = useCallback( () => {
		if ( allowCustomIndustries || ! localValueRef.current ) {
			return;
		}

		//if the user typed and not clicked an option this value will be true. If we don't allow custom values then we revert to the initial value
		if ( typedRef.current ) {
			setLocalValue( initialValueOnFocusRef.current );
			onChange( initialValueOnFocusRef.current );
		}
	}, [ allowCustomIndustries ] );

	//if there is some text populate de option on mount
	useEffect( () => {
		if ( value ) {
			updateSuggestions( value );
		}
	}, [] );
	return (
		<SuggestionsInput
			ref={ ref }
			flip={ false }
			options={ displayedOptions }
			onChange={ onInputChange }
			onFocus={ onFocus }
			onBlur={ onBlur }
			value={ localValue }
			popoverClassName={ 'kubio-ai-wizard2-industry-suggestions-popover' }
			debounceDelay={ 0 }
			onSuggestionClick={ ( option, _onChange ) => {
				typedRef.current = false;
				if ( option.isLoading ) {
					return;
				}

				_onChange( option.value, true, true );
			} }
			placeholder={ placeholder }
			searchFilter={ false }
			optionRender={ ( option ) => {
				if ( option.isLoading ) {
					return (
						<div className="kubio-ai-language-style-select-item is-disabled">
							<Spinner />
						</div>
					);
				}

				return (
					<div className="kubio-ai-language-style-select-item">
						{ !! option.isCurrent && (
							<strong>{ option.label }</strong>
						) }
						{ ! option.isCurrent && <span>{ option.label }</span> }
					</div>
				);
			} }
		/>
	);
};

export { IndustrySuggestionsInput };
