<?php

namespace Kubio\Blocks;

use Kubio\Core\Arr;
use Kubio\Core\Blocks\Query\QueryPagination;
use Kubio\Core\Blocks\BlockBase;
use Kubio\Core\Registry;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class PaginationNumbersBlock extends BlockBase {
	const OUTER = 'outer';

	public function mapPropsToElements() {
		return array(
			self::OUTER => array(
				'innerHTML' => $this->getPageNumbers(),
			),
		);
	}

	private function getPageNumbers() {

		if ( ! Arr::get( $this->block_context, 'useMainQuery', false ) ) {
			return QueryPagination::numbersHtml( $this->block_context, $this->getAttribute( 'show_all', false ) );
		}

		$pages_data = $this->getPagesData();

		return paginate_links(
			array(
				'prev_next' => false,
				'total'     => esc_attr( $pages_data['total'] ),
				'current'   => esc_attr( $pages_data['current'] ),
				'show_all'  => esc_attr( $this->getAttribute( 'show_all', false ) ),
			)
		);
	}

	// the main query's pages
	private function getPagesData() {
		global $wp_query;
		$current = get_query_var( 'paged' ) ? (int) get_query_var( 'paged' ) : 1;
		$total   = isset( $wp_query->max_num_pages ) ? $wp_query->max_num_pages : 1;

		return array(
			'total'   => $total,
			'current' => $current,
		);
	}

	public function serverSideRender( $wp_block ) {
		return paginate_links(
			array(
				'prev_next' => false,
				'total'     => 12,
				'current'   => 2,
				'show_all'  => $this->getAttribute( 'show_all', false ),
			)
		);
	}

	public function render( $wp_block ) {

		if ( ! $this->shouldRender() && ! $this->isSandboxRender() ) {
			return '';
		}

		return parent::render( $wp_block );
	}

	private function shouldRender() {

		if ( Arr::get( $this->block_context, 'useMainQuery', false ) ) {
			return $this->shouldRenderMainQueryButton();
		}

		return $this->shouldRenderCustomQueryButton();
	}

	private function shouldRenderMainQueryButton() {
		global $wp_query;

		$total = isset( $wp_query->max_num_pages ) ? $wp_query->max_num_pages : 1;

		return $total > 1;
	}

	private function shouldRenderCustomQueryButton() {
		return QueryPagination::totalPages( $this->block_context ) > 1;
	}
}

Registry::registerBlock( __DIR__, PaginationNumbersBlock::class );
