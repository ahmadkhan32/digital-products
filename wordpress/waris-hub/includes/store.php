<?php
defined('ABSPATH') || exit;
function wdh_source($p){
    $key=$p->get_meta('_wdh_source');
    if(!$key)return [];
    foreach(wdh_data('catalog') as $item)if($item['slug']===$key)return $item;
    return [];
}
function wdh_released($p){
    return $p->get_status()==='publish' && $p->get_meta('_wdh_approved')==='yes'
        && $p->is_type('simple') && $p->is_virtual() && $p->is_downloadable() && count($p->get_downloads())>0
        && get_woocommerce_currency()==='PKR' && (float)$p->get_price()>0;
}
add_filter('woocommerce_is_purchasable',function($can,$p){
    if(!wdh_managed($p))return $can;
    if(!empty(wdh_source($p)['file']) || !empty(wdh_source($p)['runs']))return false;
    return $can && wdh_released($p);
},20,2);
add_filter('woocommerce_get_price_html',function($html,$p){
    if(!wdh_managed($p))return $html;
    if($p->is_purchasable())return $html;
    $d=wdh_source($p);
    if(!empty($d['file']))return 'Try demo';
    if(!empty($d['price']))return 'Sample price · PKR '.number_format_i18n($d['price']).(empty($d['runs'])?'':' / '.absint($d['runs']).' drafts');
    return 'Sales paused';
},20,2);
function wdh_info($p){
    $d=wdh_source($p);$id=$p->get_id();$u=get_permalink($id);
    $demo=$p->get_meta('_wdh_demo');
    $connected=uc_market_product($p);
    if(!empty($d['demo']))$demo=WDH_URL.'demos/'.$d['demo'];
    if(!empty($d['offer']))$demo='https://digital-products-website-teal.vercel.app/ai-tools?offer='.rawurlencode($d['offer']).'#preview';
    if(!empty($d['tool']) && !empty($d['preview']))$demo='https://digital-products-website-teal.vercel.app/tools/'.rawurlencode($d['tool']);
    $sample=!empty($d['file']);
    if($sample)$demo='https://digital-products-website-teal.vercel.app/library/'.rawurlencode($d['slug']).'#demo';
    $is_live=$p->is_purchasable() && $p->is_in_stock() && wdh_methods() && wc_get_page_id('checkout')>0;
    $pic=wp_get_attachment_image_url($p->get_image_id(),'large');
    $cost=$is_live?(float)wc_get_price_to_display($p,['price'=>min(array_map('floatval',array_column(wdh_plans($p),'price')))]):($d['price']??0);
    return wdh_contact($p)+['id'=>$id,'slug'=>$p->get_slug(),'title'=>$p->get_name(),'category'=>$p->get_meta('_wdh_category'),
      'description'=>wp_strip_all_tags($p->get_short_description()),'price'=>$cost,'runs'=>$d['runs']??0,
      'state'=>$connected?'external':($sample?'preview':($is_live?'sale':(isset($d['price']) && !$p->is_purchasable()?'preview':'paused'))),
      'image'=>$pic?:'','url'=>$u,'demo'=>$demo?:'','plans'=>$is_live?array_values(wdh_plans($p)):[],
      'contents'=>$d['contents']??[$p->get_meta('_wdh_details')],'use'=>$d['use']??$p->get_meta('_wdh_requirements'),
      'support'=>$p->get_meta('_wdh_support'),'license'=>$p->get_meta('_wdh_licence'),'sample'=>$d['sample']??'',
      'download'=>'','format'=>$d['format']??$p->get_meta('_wdh_format')];
}
function wdh_find($query='',$category='',$mode='',$page=1,$limit=12){
    $args=['post_type'=>'product','post_status'=>'publish','has_password'=>false,'s'=>$query,'posts_per_page'=>$limit,'paged'=>max(1,$page),
        'orderby'=>['menu_order'=>'ASC','ID'=>'ASC'],'meta_query'=>[['key'=>'_wdh_category','compare'=>'EXISTS']]];
    if($category)$args['meta_query'][]=['key'=>'_wdh_category','value'=>$category];
    if($mode==='free')$args['meta_query'][]=['key'=>'_wdh_source','value'=>array_column(array_filter(wdh_data('catalog'),fn($i)=>isset($i['file'])),'slug'),'compare'=>'IN'];
    $args['tax_query']=[['taxonomy'=>'product_visibility','field'=>'name','terms'=>['exclude-from-catalog'],'operator'=>'NOT IN']];
    $q=new WP_Query($args);$items=[];
    foreach($q->posts as $row){
        $p=wc_get_product($row->ID);
        if(!$p || $p->get_status()!=='publish'||!$p->is_visible())continue;
        $items[]=wdh_info($p);
    }
    return ['items'=>$items,'pages'=>(int)$q->max_num_pages];
}
add_action('rest_api_init',function(){
    register_rest_route('waris/v1','/catalog',['methods'=>'GET','permission_callback'=>'__return_true','callback'=>function($r){
        if(!wdh_active())return new WP_Error('offline','Shop unavailable.',['status'=>503]);
        return rest_ensure_response(['store'=>wdh_page('library'),'studio'=>wdh_page('studio'),'account'=>wdh_destination('account')]+wdh_find('','','',max(1,absint($r->get_param('page'))),48));
    }]);
});
add_shortcode('waris_actions',function(){
    if(!wdh_active()||!is_singular('product'))return '';
    $p=wc_get_product(get_queried_object_id());
    if(!$p||!$p->get_meta('_wdh_category'))return '';
    $x=wdh_info($p);
    return '<div class="wdh">'.wdh_purchase_box($p,$x).wdh_btn($x['demo'],'Open demo').'</div>';
});
add_shortcode('waris_shop',function($atts){
    if(!wdh_active())return '<p>Store temporarily unavailable.</p>';
    $a=shortcode_atts(['mode'=>'','category'=>'','limit'=>12],$atts);
    $full=$a['mode']==='';
    $term=$full?wdh_query('find'):'';
    $cat=$a['category']?:($full?wdh_query('kind'):'');
    $page=$full?max(1,absint(wdh_query('browse'))):1;
    $url=get_permalink();$out='<div class="wdh alignwide">';
    if($full)$out.=wdh_filters($url,$term,$cat,(bool)$a['category']);
    $data=wdh_find($term,$cat,$a['mode'],$page,min(48,max(1,absint($a['limit']))));
    if(!$data['items'])$out.='<p>No matching products yet. <a href="'.esc_url(wdh_page('library')).'">Browse all products</a></p>';
    $level=$full?2:3;
    $out.='<div class="wdh-grid">';
    foreach($data['items'] as $x){
        $u=esc_url($x['url']);$t=esc_html($x['title']);
        $label=match($x['state']){
            'external'=>'Direct seller checkout','preview'=>'Demo only','paused'=>'Sales paused',default=>($x['state']==='preview'?'Sample · ':(count($x['plans'])>1?'From ':'')).'PKR '.number_format_i18n($x['price'],0).($x['runs']?' / '.$x['runs'].' drafts':'')
        };
        $out.='<article class="wh-card">';
        if($x['image'])$out.='<a tabindex="-1" aria-hidden="true" href="'.$u.'"><img loading="lazy" src="'.esc_url($x['image']).'" alt=""></a>';
        $out.='<p class="wdh-kicker">'.esc_html($x['category']).'</p><h'.$level.' class="has-heading-small-font-size"><a href="'.$u.'">'.$t.'</a></h'.$level.'><p>'.esc_html($x['description']).'</p><p><strong>'.esc_html($label).'</strong></p>';
        $out.=wdh_seller_ui($x,true).'<div class="wdh-row">'.wdh_btn($x['url'],$x['state']==='sale'?'Choose a plan':'View details',$x['state']==='sale'?'fill':'outline').wdh_btn($x['demo'],'Try demo','low-emphasis').'</div></article>';
    }
    $out.='</div>';
    if($full && $data['pages']>1){
        $out.='<nav aria-label="Products" class="wdh-row">';
        foreach([-1=>'Previous',1=>'Next'] as $delta=>$label){
            $n=$page+$delta;
            if($n>0&&$n<=$data['pages'])$out.=wdh_btn(add_query_arg(['browse'=>$n,'find'=>$term,'kind'=>$cat],$url),$label);
        }
        $out.='</nav>';
    }
    return $out.'</div>';
});
function wdh_filters($url,$term='',$cat='',$fixed=false){
    $s='<form class="wdh-row" role="search" method="get" action="'.esc_url($url).'">';
    if(!get_option('permalink_structure'))$s.='<input type="hidden" name="page_id" value="'.absint(url_to_postid($url)).'">';
    $s.='<label>Search products<input type="search" name="find" value="'.esc_attr($term).'" placeholder="Inventory, portfolio, prompts"></label>';
    if(!$fixed){
        $s.='<label>Category<select name="kind"><option value="">All products</option>';
        foreach(wdh_tags() as $t)$s.='<option '.selected($cat,$t,false).'>'.esc_html($t).'</option>';
        $s.='</select></label>';
    }
    return $s.'<button class="wp-element-button" type="submit">Search</button></form>';
}
add_shortcode('waris_search',fn()=>'<div class="wdh">'.wdh_filters(wdh_page('library')).'</div>');
add_shortcode('waris_links',function($atts){
    $a=shortcode_atts(['to'=>'library'],$atts);
    $labels=['library'=>'All products','studio'=>'Seller Studio','requests'=>'Request a solution','account'=>'My account','orders'=>'My orders','contact'=>'Contact us','email'=>'Email support','whatsapp'=>'Ask on WhatsApp','services'=>'Browse services','tools'=>'Free tools','blog'=>'Read the guides','agents'=>'Explore AI agents','models'=>'AI models'];
    $s='';
    foreach(explode(',',$a['to']) as $k){
        if(!isset($labels[$k]))continue;
        $url=$k==='whatsapp'?wdh_chat():wdh_destination($k);
        if($k==='email' && is_email(get_option('wdh_support_email',''))) $url='mailto:'.get_option('wdh_support_email');
        $s.=wdh_btn($url,$labels[$k],$s?'outline':'fill');
    }
    return '<div class="wdh wdh-row">'.$s.'</div>';
});
