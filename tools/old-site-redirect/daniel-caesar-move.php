<?php
/**
 * Plugin Name: Daniel Caesar - انتقال به سایت جدید
 * Description: همه بازدیدکنندگان danielcaesar-watch.com را با ریدایرکت دائمی (301) به daniel-caesar.com می‌فرستد. با غیرفعال کردن افزونه، سایت قدیمی برمی‌گردد. پنل مدیریت باز می‌ماند.
 * Version: 1.0
 * Requires PHP: 5.6
 */
if (!defined('ABSPATH')) exit;

/** New address for an old path, or null when the request must be left alone. */
function dc_move_target($uri) {
  $path = rawurldecode((string) strtok((string) $uri, '?'));
  if (preg_match('#^/(wp-admin|wp-login\.php|wp-json|wp-content|wp-includes|wp-cron\.php|xmlrpc\.php|wp-sitemap|robots\.txt|google[0-9a-f]+\.html|\.well-known)#i', $path)) return null;
  $new = 'https://daniel-caesar.com';
  $path = trim(preg_replace('#^/(en|zh)(?=/|$)#i', '', $path), '/');
  $parts = explode('/', strtolower($path));
  $first = $parts[0];
  $second = isset($parts[1]) ? $parts[1] : '';
  if ($first === 'product') {
    $groups = array(
      'men' => 'dc-1332 dc-1331 dc-1329 dc-1321 dc-1307 dc-1298 dc-1297 dc-1296 dc-1293 dc-1292 dc-1291 dc-1290 dc-1278 dc-1277 dc-1276 dc-1274-2 dc-1242-2 dc-1106-2 dc-1340 dc-1337 dc-1334 dc-1333 dc-1330 dc-1328 dc-1325 dc-1322 dc-1308 dc-1301 dc-1300 dc-1295 dc-1289 dc-1288 dc-1287 dc-1286 dc-1284 dc-1283 dc-1281 dc-1253 dc-1239 dc-1237 dc-1254 dc-1258 dc-1259 dc-1242 dc-1236 dc-1257 dc-1241 dc-1233 dc-1256 dc-1238 dc-1226 dc-1220 dc-1219 dc-1218 dc-1217 dc-1215 dc-1214 dc-1213 dc-1212 dc-1211 dc-1210 dc-1186 dc-1189 dc-1170 dc-1163 dc-1188 dc-1187 dc-1184 dc-1182 dc-1181 dc-1179 dc-1175 dc-1171 dc-1169 dc-1168 dc-1167 dc-1166 dc-1149 dc-1112 dc-1106 dc-1101 1139 1138 1136 1117 1118 1116 1115 1113 1112 1111 1109 1108 1103 1107 1102 1106 1101',
      'women' => 'dc-1326 dc-1319 dc-1310 dc-1309 dc-1305 dc-1269 dc-1268-2 dc-1226-2 dc-1267-2 dc-1317 dc-1316 dc-1315 dc-1314 dc-1313 dc-1312 dc-1311 dc-1304 dc-1302 dc-1273 dc-1246 dc-1213-2 dc-1266 dc-1261 dc-1274 dc-1264 dc-1267 dc-1271 dc-1272 dc-1265 dc-1252 dc-1268 dc-1263 dc-1231 dc-1230 dc-1229 dc-1228 dc-1203 dc-1201 dc-1200 dc-1199 dc-1198 dc-1197 dc-1195 dc-1194 dc-1193 dc-1192 dc-1511 dc-1196 dc-1142 dc-1191 dc-1190 dc-1153 dc-1152 dc-1150 dc-1148 dc-1147 dc-1146 dc-1145 dc-1144 dc-1143 dc-1141 dc-1140 dc-1134 dc-1128 1129 1128 1130 1132 1131 1135 1127 1126 1133',
      'set' => 'dc-1338 dc-1324 dc-1323 dc-1320 dc-1280 dc-1279 dc-1275 dc-1282 dc-1337-2 dc-1335 dc-1333-2 dc-1245 dc-1208 dc-1204-2 dc-1222 dc-1259-2 dc-1247 dc-1244 dc-1251 dc-1112-2 dc-1250 dc-1234 dc-1223 dc-1221 dc-1204 dc-1155 dc-1174 dc-1165 dc-1162 dc-1161 dc-1160 dc-1157 dc-1156 dc-1154 dc-1185 dc-1178 dc-1177 dc-1173 dc-1172 dc-1164 dc-1159 dc-1158 1125 1124 1123 1122 1121',
    );
    foreach ($groups as $g => $list) {
      if ($second !== '' && in_array($second, explode(' ', $list), true)) return "$new/watches?g=$g";
    }
    return "$new/watches";
  }
  if ($first === 'product-category') {
    $cats = array('men-watch' => 'men', 'women-watch' => 'women', 'set-watch' => 'set');
    return isset($cats[$second]) ? "$new/watches?g=" . $cats[$second] : "$new/watches";
  }
  if ($first === 'shop' || $first === 'products') return "$new/watches";
  if ($first === 'contact') return "$new/contact";
  return "$new/";
}

add_action('init', function () {
  if (is_admin() || (defined('DOING_AJAX') && DOING_AJAX) || (defined('DOING_CRON') && DOING_CRON) || (defined('WP_CLI') && WP_CLI)) return;
  // Never act on another domain, so the plugin cannot loop if it is ever copied to the new site.
  $host = strtolower(isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '');
  if (!preg_match('/^(www\.)?danielcaesar-watch\.com(:\d+)?$/', $host)) return;
  $to = dc_move_target(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/');
  if ($to === null) return;
  header('X-Redirect-By: daniel-caesar-move');
  header('Location: ' . $to, true, 301);
  exit;
}, 0);
