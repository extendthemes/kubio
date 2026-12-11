( function ( $ ) {
	const escapeLetter = ( letter ) =>
		( { '&': '&amp;', '<': '&lt;', '>': '&gt;' } )[ letter ] || letter;

	const animatedHeadline = function ( options ) {
		const settings = $.extend(
			{
				// Below are the default settings.
				animationType: 'rotate-1',
				animationDelay: 2500,
				barAnimationDelay: 3800,
				barWaiting: 800,
				lettersDelay: 50,
				typeLettersDelay: 150,
				selectionDuration: 500,
				typeAnimationDelay: 1300,
				revealDuration: 600,
				revealAnimationDelay: 1500,
			},
			options
		);

		let duration = settings.animationDelay;

		this.each( function () {
			const headline = $( this );

			if ( settings.animationType ) {
				if (
					settings.animationType === 'type' ||
					settings.animationType === 'rotate-2' ||
					settings.animationType === 'rotate-3' ||
					settings.animationType === 'scale'
				) {
					headline
						.find( '.ah-headline' )
						.addClass( 'letters ' + settings.animationType );
				} else if ( settings.animationType === 'clip' ) {
					headline
						.find( '.ah-headline' )
						.addClass( settings.animationType + ' is-full-width' );
				} else {
					headline
						.find( '.ah-headline' )
						.addClass( settings.animationType );
				}
			}

			singleLetters( $( '.ah-headline.letters' ).find( 'b' ) );

			if ( headline.hasClass( 'loading-bar' ) ) {
				duration = settings.barAnimationDelay;
				setTimeout( function () {
					headline
						.find( '.ah-words-wrapper' )
						.addClass( 'is-loading' );
				}, settings.barWaiting );
			} else if ( headline.hasClass( 'clip' ) ) {
				const spanWrapper = headline.find( '.ah-words-wrapper' ),
					newWidth = spanWrapper.width() + 10;
				spanWrapper.css( 'width', newWidth );
			} else if ( ! headline.find( '.ah-headline' ).hasClass( 'type' ) ) {
				//assign to .ah-words-wrapper the width of its longest word
				const words = headline.find( '.ah-words-wrapper b' );
				let width = 0;
				words.each( function () {
					const wordWidth = $( this ).width();
					if ( wordWidth > width ) {
						width = wordWidth;
					}
				} );
				headline.find( '.ah-words-wrapper' ).css( 'width', width );
			}

			//trigger animation
			setTimeout( function () {
				hideWord( headline.find( '.is-visible' ).eq( 0 ) );
			}, duration );
		} );

		function singleLetters( words ) {
			words.each( function () {
				const word = $( this ),
					// .text() decodes the markup ( `&lt;` → `<` ): escape each letter before it goes back into .html()
					letters = word.text().split( '' ).map( escapeLetter ),
					selected = word.hasClass( 'is-visible' );
				for ( const i in letters ) {
					if ( word.parents( '.rotate-2' ).length > 0 ) {
						letters[ i ] = '<em>' + letters[ i ] + '</em>';
					}
					letters[ i ] = selected
						? '<i class="in">' + letters[ i ] + '</i>'
						: '<i>' + letters[ i ] + '</i>';
				}
				const newLetters = letters.join( '' );
				// eslint-disable-next-line kubio/no-unsafe-jquery-html -- our own <i> / <em> tags around escaped letters
				word.html( newLetters ).css( 'opacity', 1 );
			} );
		}

		function hideWord( word ) {
			const nextWord = takeNext( word );

			if ( word.parents( '.ah-headline' ).hasClass( 'type' ) ) {
				const parentSpan = word.parent( '.ah-words-wrapper' );
				parentSpan.addClass( 'selected' ).removeClass( 'waiting' );
				setTimeout( function () {
					parentSpan.removeClass( 'selected' );
					word.removeClass( 'is-visible' )
						.addClass( 'is-hidden' )
						.children( 'i' )
						.removeClass( 'in' )
						.addClass( 'out' );
				}, settings.selectionDuration );
				setTimeout( function () {
					showWord( nextWord, settings.typeLettersDelay );
				}, settings.typeAnimationDelay );
			} else if ( word.parents( '.ah-headline' ).hasClass( 'letters' ) ) {
				const bool =
					word.children( 'i' ).length >=
					nextWord.children( 'i' ).length
						? true
						: false;
				hideLetter(
					word.find( 'i' ).eq( 0 ),
					word,
					bool,
					settings.lettersDelay
				);
				showLetter(
					nextWord.find( 'i' ).eq( 0 ),
					nextWord,
					bool,
					settings.lettersDelay
				);
			} else if ( word.parents( '.ah-headline' ).hasClass( 'clip' ) ) {
				word.parents( '.ah-words-wrapper' ).animate(
					{ width: '2px' },
					settings.revealDuration,
					function () {
						switchWord( word, nextWord );
						showWord( nextWord );
					}
				);
			} else if (
				word.parents( '.ah-headline' ).hasClass( 'loading-bar' )
			) {
				word.parents( '.ah-words-wrapper' ).removeClass( 'is-loading' );
				switchWord( word, nextWord );
				setTimeout( function () {
					hideWord( nextWord );
				}, settings.barAnimationDelay );
				setTimeout( function () {
					word.parents( '.ah-words-wrapper' ).addClass(
						'is-loading'
					);
				}, settings.barWaiting );
			} else {
				switchWord( word, nextWord );
				setTimeout( function () {
					hideWord( nextWord );
				}, settings.animationDelay );
			}
		}

		function showWord( word, letterDuration ) {
			if ( word.parents( '.ah-headline' ).hasClass( 'type' ) ) {
				showLetter(
					word.find( 'i' ).eq( 0 ),
					word,
					false,
					letterDuration
				);
				word.addClass( 'is-visible' ).removeClass( 'is-hidden' );
			} else if ( word.parents( '.ah-headline' ).hasClass( 'clip' ) ) {
				word.parents( '.ah-words-wrapper' ).animate(
					{ width: word.width() + 10 },
					settings.revealDuration,
					function () {
						setTimeout( function () {
							hideWord( word );
						}, settings.revealAnimationDelay );
					}
				);
			}
		}

		function hideLetter( letter, word, bool, letterDuration ) {
			letter.removeClass( 'in' ).addClass( 'out' );

			if ( ! letter.is( ':last-child' ) ) {
				setTimeout( function () {
					hideLetter( letter.next(), word, bool, letterDuration );
				}, letterDuration );
			} else if ( bool ) {
				setTimeout( function () {
					hideWord( takeNext( word ) );
				}, settings.animationDelay );
			}

			if (
				letter.is( ':last-child' ) &&
				$( 'html' ).hasClass( 'no-csstransitions' )
			) {
				const nextWord = takeNext( word );
				switchWord( word, nextWord );
			}
		}

		function showLetter( letter, word, bool, letterDuration ) {
			letter.addClass( 'in' ).removeClass( 'out' );

			if ( ! letter.is( ':last-child' ) ) {
				setTimeout( function () {
					showLetter( letter.next(), word, bool, letterDuration );
				}, letterDuration );
			} else {
				if ( word.parents( '.ah-headline' ).hasClass( 'type' ) ) {
					setTimeout( function () {
						word.parents( '.ah-words-wrapper' ).addClass(
							'waiting'
						);
					}, 200 );
				}
				if ( ! bool ) {
					setTimeout( function () {
						hideWord( word );
					}, settings.animationDelay );
				}
			}
		}

		function takeNext( word ) {
			return ! word.is( ':last-child' )
				? word.next()
				: word.parent().children().eq( 0 );
		}

		function switchWord( oldWord, newWord ) {
			oldWord.removeClass( 'is-visible' ).addClass( 'is-hidden' );
			newWord.removeClass( 'is-hidden' ).addClass( 'is-visible' );
		}
	};

	// if in preview, add a small delay ( let the styling complete )
	if ( window.wp && window.wp.customize ) {
		$.fn.animatedHeadline = function () {
			const self = this,
				args = arguments;
			setTimeout( () => {
				animatedHeadline.apply( self, args );
			}, 100 );
		};
	} else {
		$.fn.animatedHeadline = animatedHeadline;
	}
} )( jQuery );
