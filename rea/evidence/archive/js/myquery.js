/* ---------------------------------------------------------------------------
 * Evidence file: myquery.js — custom JavaScript of the PRE-2024 pandex site.
 * Source: https://web.archive.org/web/20240831220749js_/https://www.pandexstoragesystems.com/js/myquery.js
 * (originally http://pandexstoragesystems.com/js/myquery.js)
 * Captured via Wayback replay 2026-12-19. The Internet Archive wombat replay
 * wrapper and its appended archive comment were stripped; application code is
 * verbatim (markdown escape sequences from the capture channel were reversed).
 * --------------------------------------------------------------------------- */

jQuery(document).ready(function($) {

 // Fixa navbar ao ultrapassa-lo
 var $hiddenHeight = $('nav').height();
 var navbar = $('nav'),
 distance = navbar.offset().top,
 $window = $(window);

 $window.scroll(function() {
 if ($window.scrollTop() >= distance) {
 navbar.removeClass('navbar-fixed-top').addClass('navbar-fixed-top');
 $("#hidden-header").css("height", $hiddenHeight + 'px');
 $('nav').css("opacity",0.96).css("overflow","visible");
 } else {
 navbar.removeClass('navbar-fixed-top');
 $("#hidden-header").css("height", "0px");
 $('nav').css("opacity",1).css("overflow","visible");
 }
 });
});

jQuery(document).ready(function () {
 // body...

 $('.submenu').hover(function () {
 // body...
 if($(window).width() >= 769){
 $(this).find("ul").stop().fadeToggle('2000');
 }
 else{
 $(this).find("ul").stop().slideToggle('2000');
 }
 });

});
jQuery(document).ready(function () {
 // body...
 $("#enquiry img").click(function () {
 // body...
 if($("#enquiry").css("left") == "0px"){
 $("#enquiry").css("left","250px");
 $("#enquiry_inner").css("left","0");
 }
 else{
 $("#enquiry").css("left","0px");
 $("#enquiry_inner").css("left","-250px");
 }
 });
});
