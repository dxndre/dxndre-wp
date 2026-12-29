<?php
/**
 * Site-wide command palette and LogItDown introduction.
 */

function dx_public_command_markup() {
	$items = dx_public_destinations();
	$gym_data = function_exists('dxgym_data') ? dxgym_data() : [];
	$gym_records = array_column(array_merge($gym_data['reviews'] ?? [], $gym_data['gyms'] ?? []), null, 'id');
	$route_images = [];
	if (function_exists('dxb_photos')) foreach (dxb_photos() as $photo) {
		$route = strtoupper(trim((string)($photo['route'] ?? '')));
		if ($route && !empty($photo['id']) && empty($route_images[$route])) $route_images[$route] = (int)$photo['id'];
	}
	// Resolve registered WordPress sizes explicitly; never guess filenames.
	foreach ($items as &$item) {
		$attachment = !empty($item['id']) ? get_post_thumbnail_id($item['id']) : 0;
		if (($item['type'] ?? '') === 'Bus route' && preg_match('/^Route ([A-Z0-9]+)$/i', $item['title'], $route)) {
			$item['busRoute'] = strtoupper($route[1]);
			$attachment = $route_images[$item['busRoute']] ?? 0;
			if ($attachment) $item['image'] = wp_get_attachment_image_url($attachment, 'medium') ?: '';
		}
		if (!empty($item['id']) && isset($gym_records[$item['id']])) {
			$gym = $gym_records[$item['id']];
			$item['description'] = implode(' · ', array_filter([$gym['chain'], $gym['location']]));
			$item['gymScore'] = is_numeric($gym['overall']) ? (float)$gym['overall'] : null;
			$band = dxgym_band($item['gymScore']);
			$item['gymScoreColor'] = $band['color']; $item['gymScoreBand'] = $band['label'];
            $item['gymAmenities'] = [];
            foreach (['gym'=>'Gym', 'swim'=>'Swimming pool', 'spa'=>'Spa', 'cafe'=>'Café', 'parking'=>'Parking'] as $key=>$name) {
                if (isset($gym['scores'][$key]) && is_numeric($gym['scores'][$key]) && (float)$gym['scores'][$key]>=0) $item['gymAmenities'][]=$name;
            }
            if (($gym['padel']??'')==='available') $item['gymAmenities'][]='Padel';
            if (($gym['open24']??null)===true) $item['gymAmenities'][]='24-hour access';
		}
		if (!empty($item['project']) && function_exists('dxndre_portfolio_project_data')) {
			$project = dxndre_portfolio_project_data(get_post($item['id']));
			$item['projectTypes'] = array_values($project['types'] ?? []);
		}

		if (!$attachment) continue;
		$item['imageThumbnail'] = wp_get_attachment_image_url($attachment, 'thumbnail') ?: ($item['image'] ?? '');
		$item['imageLarge'] = wp_get_attachment_image_url($attachment, 'large') ?: ($item['image'] ?? '');
	}
	unset($item);
	?>
	<button id="dx-command-open" type="button" aria-haspopup="dialog" aria-controls="dx-command" hidden>DX. Command <kbd>⌘ / Ctrl K</kbd></button>
	<dialog id="dx-command" aria-labelledby="dx-command-title">
		<header><h2 id="dx-command-title">DX. Command</h2><button type="button" data-command-close aria-label="Close command palette">×</button></header>
		<label class="visually-hidden" for="dx-command-query">Find a page, project or bus route</label>
		<input id="dx-command-query" placeholder="Find a page, project or bus route" type="search" maxlength="80" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="dx-command-results">
		<div class="dx-command-grid">
			<ul id="dx-command-results" role="listbox" aria-label="Results"></ul>
			<div data-command-preview></div>
		</div>
		<p data-command-status role="status"></p><div class="dx-command-footer-actions"><button type="button" data-command-clear hidden>Clear recent activity</button><button type="button" class="dx-site-guide-open" aria-haspopup="dialog">Ask my site guide ↗</button></div>
	</dialog>
	<script type="application/json" id="dx-command-index"><?php echo wp_json_encode( $items, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ); ?></script>
	<?php
}
add_action('wp_body_open','dx_public_command_markup');

