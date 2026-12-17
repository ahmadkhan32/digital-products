<?php
defined('ABSPATH') || exit;
add_action('admin_menu',function(){
    add_submenu_page('waris-hub','Daily sales','Daily sales','manage_options','wdh-daily','wdh_daily_page');
});
function wdh_sales_sql($day){
    $tz=wp_timezone();
    $start=DateTimeImmutable::createFromFormat('!Y-m-d',$day,$tz);
    if(!$start || $start->format('Y-m-d')!==$day || $day>current_time('Y-m-d'))return '';
    $range=$start->getTimestamp().'...'.($start->modify('+1 day')->getTimestamp()-1);
    $count=0;$total=0;$page=1;
    do{
        $orders=wc_get_orders(['type'=>'shop_order','date_paid'=>$range,'status'=>['processing','completed'],'limit'=>100,'page'=>$page++,'paginate'=>true,'orderby'=>'ID','order'=>'ASC']);
        foreach($orders->orders as $order){
            if(!wdh_is_order($order) || $order->get_currency()!=='PKR' || !$order->is_paid())continue;
            $count++;
            foreach($order->get_items() as $id=>$line){
                if(!$line->get_meta('_wdh_selected'))continue;
                $amount=(float)$line->get_total()-abs((float)$order->get_total_refunded_for_item($id));
                $total+=max(0,(int)round($amount*100));
            }
        }
    }while($page<=$orders->max_num_pages);
    $amount=number_format($total/100,2,'.','');
    return "insert into public.waris_sales (sale_day, paid_orders, sales_pkr)\nvalues ('$day', $count, $amount)\non conflict (sale_day) do update set\n  paid_orders = excluded.paid_orders, sales_pkr = excluded.sales_pkr;";
}
function wdh_daily_page(){
    if(!current_user_can('manage_options') || !wdh_active())return;
    $day=wdh_query('day')?:current_time('Y-m-d');
    echo '<div class="wrap"><h1>Daily sales</h1><p>Optional Supabase report. No customer data, credentials or payment slips are sent. Use the SQL Editor as the project owner.</p>';
    echo '<h2>1. Run once in Supabase</h2><textarea class="large-text code" rows="8" readonly>'.esc_textarea(file_get_contents(WDH_DIR.'docs/supabase.sql')).'</textarea>';
    echo '<h2>2. Choose the payment date</h2><p>Uses the WordPress timezone. Counts paid Urbannexcart orders currently processing or completed. Sales include only Urbannexcart product lines after discounts and itemized refunds, excluding tax and fees. Re-export affected dates after refunds. This is a snapshot for one store.</p>';
    echo '<form method="get"><input type="hidden" name="page" value="wdh-daily"><input type="date" name="day" required max="'.esc_attr(current_time('Y-m-d')).'" value="'.esc_attr($day).'"> <button class="button">Generate SQL</button></form>';
    echo '<h2>3. Run this daily update in Supabase</h2><textarea class="large-text code" rows="5" readonly>'.esc_textarea(wdh_sales_sql($day)?:'Choose a valid day.').'</textarea></div>';
}
