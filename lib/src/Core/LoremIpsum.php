<?php

namespace Kubio\Core;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Placeholder text for the AI generated posts and products: paragraphs of random Latin sentences, separated by an
 * empty line. Replaces fzaninotto/faker ( abandoned ), of which Kubio only used paragraphs( $n, true ); the same
 * shape: 1 to 4 sentences per paragraph, 3 to 8 words per sentence.
 */
class LoremIpsum {

	/** Space separated, split once by words(). */
	const WORDS =
		'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et ' .
		'dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ' .
		'ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla ' .
		'pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim ' .
		'id est laborum perspiciatis unde omnis iste natus error voluptatem accusantium doloremque laudantium ' .
		'totam rem aperiam eaque ipsa quae ab illo inventore veritatis quasi architecto beatae vitae dicta ' .
		'explicabo nemo ipsam quia voluptas aspernatur aut odit fugit consequuntur magni dolores eos ratione ' .
		'sequi nesciunt neque porro quisquam dolorem adipisci numquam eius modi tempora incidunt magnam ' .
		'quaerat minima nostrum exercitationem ullam corporis suscipit laboriosam aliquid commodi consequatur ' .
		'autem vel eum iure quam nihil molestiae illum quo at vero accusamus iusto odio dignissimos ducimus ' .
		'blanditiis praesentium voluptatum deleniti atque corrupti quos quas molestias excepturi occaecati ' .
		'cupiditate provident similique mollitia animi dolorum fuga harum quidem rerum facilis expedita ' .
		'distinctio nam libero tempore cum soluta nobis eligendi optio cumque impedit minus maxime placeat ' .
		'facere possimus assumenda repellendus temporibus quibusdam officiis debitis saepe eveniet voluptates ' .
		'repudiandae recusandae itaque earum hic tenetur sapiente delectus reiciendis voluptatibus maiores ' .
		'alias perferendis doloribus asperiores repellat';

	/** $count paragraphs, separated by an empty line. */
	public static function paragraphs( $count ) {
		$paragraphs = array();
		for ( $i = 0; $i < $count; $i++ ) {
			$paragraphs[] = static::paragraph();
		}

		return implode( "\n\n", $paragraphs );
	}

	public static function paragraph() {
		$sentences = array();
		for ( $i = 0, $count = wp_rand( 1, 4 ); $i < $count; $i++ ) {
			$sentences[] = static::sentence();
		}

		return implode( ' ', $sentences );
	}

	public static function sentence() {
		$words = array();
		for ( $i = 0, $count = wp_rand( 3, 8 ); $i < $count; $i++ ) {
			$words[] = static::words()[ wp_rand( 0, count( static::words() ) - 1 ) ];
		}

		return ucfirst( implode( ' ', $words ) ) . '.';
	}

	private static function words() {
		static $words = null;
		if ( null === $words ) {
			$words = explode( ' ', static::WORDS );
		}

		return $words;
	}
}
