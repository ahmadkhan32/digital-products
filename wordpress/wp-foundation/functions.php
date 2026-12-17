<?php
defined( 'ABSPATH' ) || exit;
add_action( 'after_setup_theme', static function () {
    add_theme_support( 'wp-block-styles' );
    add_theme_support( 'editor-styles' );
    add_theme_support( 'woocommerce' );
    add_editor_style( 'style.css' );
} );
add_action( 'wp_enqueue_scripts', static function () {
    wp_enqueue_style( 'wp-foundation', get_stylesheet_uri(), array(), wp_get_theme()->get( 'Version' ) );
}, 20 );
add_action( 'init', static function () {
    register_block_pattern_category( 'wp-foundation', array( 'label' => __( 'WP Foundation', 'wp-foundation' ) ) );
    register_block_style( 'core/group', array( 'name' => 'grouped-surface', 'label' => __( 'Grouped surface', 'wp-foundation' ) ) );
    register_block_style( 'core/button', array( 'name' => 'low-emphasis', 'label' => __( 'Low emphasis', 'wp-foundation' ) ) );
} );
