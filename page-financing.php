<?php
/** Public payment options; terms come from the existing pricing flow. */
get_header(); ?>
<article class="dx-financing-page">
<header><p class="service-eyebrow">FINANCING / YOUR PROJECT, YOUR PACE</p><h1>Good work.<br>A clear payment plan.</h1><p>Choose a payment schedule for your project, with the full terms agreed before work begins.</p><a class="dx-financing-link" href="<?php echo esc_url(home_url('/pricing-calculator/')); ?>">Plan your project ↗</a></header>
<?php echo dx_financing_cards(); ?>
<section class="dx-financing-details"><div><p class="service-eyebrow">Before work begins</p><h2>Clarity from<br>the first step.</h2></div><div>
<h3>Enquire first. Pay after acceptance.</h3><p>There is nothing to pay when you enquire, use the calculator or have an initial conversation. After the call, you receive a final quotation to review and accept.</p>
<h3>Deposits form part of your total.</h3><p>For design, development, WordPress, complete projects and one-time fixes, the deposit is £50, or the quoted total if lower. It is due after acceptance and before work begins.</p>
<h3>Photography and ongoing support.</h3><p>Photography has a £10 deposit, or the quoted total if lower, after acceptance. The remaining quoted balance is due after the shoot. Retainers are quoted monthly, with commitment and billing dates confirmed before support begins.</p>
<h3>Need a different schedule?</h3><p>A custom schedule can be discussed during your call. Availability of a plan depends on the project; your accepted quotation sets out the amounts, any charge, and due dates.</p>
<a class="dx-financing-link" href="<?php echo esc_url(home_url('/start-a-project/')); ?>">Discuss your project ↗</a>
</div></section></article>
<?php get_footer(); ?>
