import fs from 'node:fs';
import assert from 'node:assert/strict';

const inventory = JSON.parse(fs.readFileSync('reports/PHASE-H2.1-PRESENTATION-INVENTORY.json', 'utf8'));
assert.equal(inventory.milestone, 'H2.1');
assert.equal(inventory.themes.selectable_theme_option_count, 13);
assert.equal(inventory.themes.css_named_theme_override_count, 12);
assert.equal(inventory.themes.genre_accent_override_count, 21);
assert.equal(inventory.narrative_presentation.text_style_count, 9);
assert.equal(inventory.genre_ui_dictionary.profile_count, 26);
assert.equal(inventory.variant_presentation.variant_skin_badge_count, 88);
assert.equal(inventory.standalone_asset_file_count, 0);
assert.equal(inventory.presentation_directory_has_only_readme, true);
assert.equal(inventory.genre_ui_dictionary.all_profiles_have_five_primary_navigation_entries, true);
assert.ok(inventory.known_gaps.length >= 5);
console.log('H2.1 presentation inventory checks: 11/11 passed');
