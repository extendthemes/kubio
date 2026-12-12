<?php

namespace Kubio\Core\Blocks\Query;

use Kubio\Core\Arr;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * A query loop that doesn't use the main query ( useMainQuery false ) pages with its own ?query-N-page=X argument,
 * like core's query blocks. The loop and its pagination blocks ( numbers, previous / next ) read the same query, page
 * and total from here.
 */
class QueryPagination {

	private static $queries = array();

	public static function queryDefault() {
		return array(
			'queryId'      => 1,
			'useMainQuery' => false,
			'query'        => array(
				'postType'     => 'post',
				'sticky'       => false,
				'post__in'     => array(),
				// phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_post__not_in
				'post__not_in' => array(),
				// phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_exclude
				'exclude'      => array(),
				'categoryIds'  => array(),
				'perPage'      => get_option( 'posts_per_page' ),
				'offset'       => 0,
				'tagIds'       => array(),
				'author'       => array(),
				'search'       => array(),
				'orderBy'      => 'date',
				'order'        => 'DESC',
			),
		);
	}

	/**
	 * The query block's context with the defaults filled in.
	 */
	public static function queryContext( $block_context ) {
		$context = array_merge( static::queryDefault(), (array) $block_context );

		// the query block saves no exclude: an empty one leaves out the post being viewed, like the editor list
		if ( empty( $context['query']['exclude'] ) && is_singular() ) {
			$current_post_id = get_queried_object_id();
			if ( $current_post_id ) {
				$context['query']['exclude'] = array( $current_post_id );
			}
		}

		// the merge above is shallow: a saved query without perPage loses the default one, and nothing paginates
		if ( empty( $context['query']['perPage'] ) ) {
			$context['query']['perPage'] = get_option( 'posts_per_page' );
		}

		return $context;
	}

	/**
	 * The page argument: query-<id>-page, or query-page for a block without a queryId ( or 0 ).
	 */
	public static function pageKey( $block_context ) {
		$query_id = Arr::get( (array) $block_context, 'queryId', false );

		return $query_id ? 'query-' . $query_id . '-page' : 'query-page';
	}

	public static function currentPage( $block_context ) {
		$page_key = static::pageKey( $block_context );

		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- the page number of the query, read like core's query-N-page
		return empty( $_GET[ $page_key ] ) ? 1 : max( 1, absint( $_GET[ $page_key ] ) );
	}

	/**
	 * The loop's WP_Query for the current page, made once per request for the loop and its pagination blocks.
	 *
	 * @return \WP_Query
	 */
	public static function query( $block_context ) {
		$context = static::queryContext( $block_context );

		/** @noinspection PhpParamsInspection */
		$query_args                        = build_query_vars_from_query_block( (object) array( 'context' => $context ), static::currentPage( $block_context ) );
		$query_args['ignore_sticky_posts'] = Arr::get( $context, 'query.sticky' ) ? false : true;

		$key = md5( wp_json_encode( $query_args ) );
		if ( ! isset( self::$queries[ $key ] ) ) {
			self::$queries[ $key ] = new \WP_Query( $query_args );
		}

		return self::$queries[ $key ];
	}

	/**
	 * The number of pages: the query's own, at most the block's "pages" setting when it has one ( as core does ).
	 *
	 * With an offset, WP_Query's max_num_pages counts the skipped posts too ( found_posts ignores the offset ), which
	 * links an empty last page: the pages are counted from the posts after the offset.
	 */
	public static function totalPages( $block_context ) {
		$max_pages   = (int) Arr::get( (array) $block_context, 'query.pages', 0 );
		$query       = static::query( $block_context );
		$query_pages = (int) $query->max_num_pages;

		$offset   = absint( Arr::get( static::queryContext( $block_context ), 'query.offset', 0 ) );
		$per_page = (int) $query->get( 'posts_per_page' );
		if ( $offset && $per_page > 0 ) {
			$query_pages = (int) ceil( max( 0, (int) $query->found_posts - $offset ) / $per_page );
		}

		return ( ! $max_pages || $max_pages > $query_pages ) ? $query_pages : $max_pages;
	}

	/**
	 * The link to a page of the loop: the current URL with the loop's page argument set.
	 */
	public static function pageLink( $block_context, $page ) {
		return add_query_arg( static::pageKey( $block_context ), max( 1, (int) $page ) );
	}

	/**
	 * The page number links of the loop ( core's query pagination numbers ).
	 */
	public static function numbersHtml( $block_context, $show_all = false ) {
		$page     = static::currentPage( $block_context );
		$page_key = static::pageKey( $block_context );
		$args     = array(
			'base'      => '%_%',
			'format'    => "?$page_key=%#%",
			'current'   => $page,
			'total'     => static::totalPages( $block_context ),
			'prev_next' => false,
			'show_all'  => (bool) $show_all,
			'add_args'  => array(),
		);

		// paginate_links() leaves the link to page 1 empty ( a link to the page as it is, the loop's page argument kept
		// ): an argument with no value makes it a real link, the way core's query pagination does
		if ( 1 !== $page ) {
			$args['add_args']['cst'] = '';
		}

		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- the main query's page, kept in the links like core does
		$paged = empty( $_GET['paged'] ) ? null : absint( $_GET['paged'] );
		if ( $paged ) {
			$args['add_args']['paged'] = $paged;
		}

		return paginate_links( $args );
	}
}
