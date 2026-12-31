
(()=>{
const root=document.getElementById('doemet'),content=root.querySelector('#dm-content'),overlay=root.querySelector('#dm-overlay'),nav=root.querySelector('#dm-nav');
const uiIconPaths={"send": [["path", {"d": "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"}], ["path", {"d": "m21.854 2.147-10.94 10.939"}]], "mail": [["path", {"d": "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"}], ["rect", {"x": "2", "y": "4", "width": "20", "height": "16", "rx": "2"}]], "chevron-right": [["path", {"d": "m9 18 6-6-6-6"}]], "group": [["path", {"d": "M3 7V5c0-1.1.9-2 2-2h2"}], ["path", {"d": "M17 3h2c1.1 0 2 .9 2 2v2"}], ["path", {"d": "M21 17v2c0 1.1-.9 2-2 2h-2"}], ["path", {"d": "M7 21H5c-1.1 0-2-.9-2-2v-2"}], ["rect", {"width": "7", "height": "5", "x": "7", "y": "7", "rx": "1"}], ["rect", {"width": "7", "height": "5", "x": "10", "y": "12", "rx": "1"}]], "chevron-down": [["path", {"d": "m6 9 6 6 6-6"}]], "info": [["circle", {"cx": "12", "cy": "12", "r": "10"}], ["path", {"d": "M12 16v-4"}], ["path", {"d": "M12 8h.01"}]], "smile": [["circle", {"cx": "12", "cy": "12", "r": "10"}], ["path", {"d": "M8 14s1.5 2 4 2 4-2 4-2"}], ["line", {"x1": "9", "x2": "9.01", "y1": "9", "y2": "9"}], ["line", {"x1": "15", "x2": "15.01", "y1": "9", "y2": "9"}]], "bird": [["path", {"d": "M16 7h.01"}], ["path", {"d": "M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20"}], ["path", {"d": "m20 7 2 .5-2 .5"}], ["path", {"d": "M10 18v3"}], ["path", {"d": "M14 17.75V21"}], ["path", {"d": "M7 18a6 6 0 0 0 3.84-10.61"}]], "pill": [["path", {"d": "m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"}], ["path", {"d": "m8.5 8.5 7 7"}]], "wind": [["path", {"d": "M12.8 19.6A2 2 0 1 0 14 16H2"}], ["path", {"d": "M17.5 8a2.5 2.5 0 1 1 2 4H2"}], ["path", {"d": "M9.8 4.4A2 2 0 1 1 11 8H2"}]], "languages": [["path", {"d": "m5 8 6 6"}], ["path", {"d": "m4 14 6-6 2-3"}], ["path", {"d": "M2 5h12"}], ["path", {"d": "M7 2h1"}], ["path", {"d": "m22 22-5-10-5 10"}], ["path", {"d": "M14 18h6"}]], "school": [["path", {"d": "M14 21v-3a2 2 0 0 0-4 0v3"}], ["path", {"d": "M18 4.933V21"}], ["path", {"d": "m4 6 7.106-3.79a2 2 0 0 1 1.788 0L20 6"}], ["path", {"d": "m6 11-3.52 2.147a1 1 0 0 0-.48.854V19a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a1 1 0 0 0-.48-.853L18 11"}], ["path", {"d": "M6 4.933V21"}], ["circle", {"cx": "12", "cy": "9", "r": "2"}]], "ellipsis": [["circle", {"cx": "12", "cy": "12", "r": "1"}], ["circle", {"cx": "19", "cy": "12", "r": "1"}], ["circle", {"cx": "5", "cy": "12", "r": "1"}]], "edit": [["path", {"d": "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"}], ["path", {"d": "M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"}]], "trash-2": [["path", {"d": "M10 11v6"}], ["path", {"d": "M14 11v6"}], ["path", {"d": "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}], ["path", {"d": "M3 6h18"}], ["path", {"d": "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}]], "bookmark": [["path", {"d": "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"}]], "pen-line": [["path", {"d": "M13 21h8"}], ["path", {"d": "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}]], "image-plus": [["path", {"d": "M16 5h6"}], ["path", {"d": "M19 2v6"}], ["path", {"d": "M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5"}], ["path", {"d": "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}], ["circle", {"cx": "9", "cy": "9", "r": "2"}]], "file": [["path", {"d": "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}], ["path", {"d": "M14 2v5a1 1 0 0 0 1 1h5"}]], "video": [["path", {"d": "m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"}], ["rect", {"x": "2", "y": "6", "width": "14", "height": "12", "rx": "2"}]], "volume-x": [["path", {"d": "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}], ["line", {"x1": "22", "x2": "16", "y1": "9", "y2": "15"}], ["line", {"x1": "16", "x2": "22", "y1": "9", "y2": "15"}]], "volume-2": [["path", {"d": "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}], ["path", {"d": "M16 9a5 5 0 0 1 0 6"}], ["path", {"d": "M19.364 18.364a9 9 0 0 0 0-12.728"}]], "mic": [["path", {"d": "M12 19v3"}], ["path", {"d": "M19 10v2a7 7 0 0 1-14 0v-2"}], ["rect", {"x": "9", "y": "2", "width": "6", "height": "13", "rx": "3"}]], "arrow-up-right": [["path", {"d": "M7 7h10v10"}], ["path", {"d": "M7 17 17 7"}]], "radio": [["path", {"d": "M16.247 7.761a6 6 0 0 1 0 8.478"}], ["path", {"d": "M19.075 4.933a10 10 0 0 1 0 14.134"}], ["path", {"d": "M4.925 19.067a10 10 0 0 1 0-14.134"}], ["path", {"d": "M7.753 16.239a6 6 0 0 1 0-8.478"}], ["circle", {"cx": "12", "cy": "12", "r": "2"}]], "check": [["path", {"d": "M20 6 9 17l-5-5"}]], "wallet": [["path", {"d": "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"}], ["path", {"d": "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"}]], "settings": [["path", {"d": "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}], ["circle", {"cx": "12", "cy": "12", "r": "3"}]], "delete": [["path", {"d": "M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"}], ["path", {"d": "m12 9 6 6"}], ["path", {"d": "m18 9-6 6"}]], "pointer": [["path", {"d": "M22 14a8 8 0 0 1-8 8"}], ["path", {"d": "M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2"}], ["path", {"d": "M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1"}], ["path", {"d": "M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10"}], ["path", {"d": "M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"}]], "keyboard": [["path", {"d": "M10 8h.01"}], ["path", {"d": "M12 12h.01"}], ["path", {"d": "M14 8h.01"}], ["path", {"d": "M16 12h.01"}], ["path", {"d": "M18 8h.01"}], ["path", {"d": "M6 8h.01"}], ["path", {"d": "M7 16h10"}], ["path", {"d": "M8 12h.01"}], ["rect", {"width": "20", "height": "16", "x": "2", "y": "4", "rx": "2"}]], "pause": [["rect", {"x": "14", "y": "3", "width": "5", "height": "18", "rx": "1"}], ["rect", {"x": "5", "y": "3", "width": "5", "height": "18", "rx": "1"}]], "user-plus": [["path", {"d": "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}], ["circle", {"cx": "9", "cy": "7", "r": "4"}], ["line", {"x1": "19", "x2": "19", "y1": "8", "y2": "14"}], ["line", {"x1": "22", "x2": "16", "y1": "11", "y2": "11"}]], "home": [["path", {"d": "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}], ["path", {"d": "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]], "rotate-cw": [["path", {"d": "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"}], ["path", {"d": "M21 3v5h-5"}]], "image": [["rect", {"width": "18", "height": "18", "x": "3", "y": "3", "rx": "2", "ry": "2"}], ["circle", {"cx": "9", "cy": "9", "r": "2"}], ["path", {"d": "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}]], "lock": [["rect", {"width": "18", "height": "11", "x": "3", "y": "11", "rx": "2", "ry": "2"}], ["path", {"d": "M7 11V7a5 5 0 0 1 10 0v4"}]], "reply": [["path", {"d": "M20 18v-2a4 4 0 0 0-4-4H4"}], ["path", {"d": "m9 17-5-5 5-5"}]], "eye-off": [["path", {"d": "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"}], ["path", {"d": "M14.084 14.158a3 3 0 0 1-4.242-4.242"}], ["path", {"d": "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"}], ["path", {"d": "m2 2 20 20"}]], "eye": [["path", {"d": "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}], ["circle", {"cx": "12", "cy": "12", "r": "3"}]], "text": [["path", {"d": "M21 5H3"}], ["path", {"d": "M15 12H3"}], ["path", {"d": "M17 19H3"}]], "user": [["path", {"d": "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"}], ["circle", {"cx": "12", "cy": "7", "r": "4"}]], "plus": [["path", {"d": "M5 12h14"}], ["path", {"d": "M12 5v14"}]], "headphones": [["path", {"d": "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"}]], "users": [["path", {"d": "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}], ["path", {"d": "M16 3.128a4 4 0 0 1 0 7.744"}], ["path", {"d": "M22 21v-2a4 4 0 0 0-3-3.87"}], ["circle", {"cx": "9", "cy": "7", "r": "4"}]], "file-pen-line": [["path", {"d": "M14.364 13.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 0 0-3.004-3.004z"}], ["path", {"d": "M14.487 7.858A1 1 0 0 1 14 7V2"}], ["path", {"d": "M20 19.645V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l2.516 2.516"}], ["path", {"d": "M8 18h1"}]], "shield-check": [["path", {"d": "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}], ["path", {"d": "m9 12 2 2 4-4"}]], "space": [["path", {"d": "M22 17v1c0 .5-.5 1-1 1H3c-.5 0-1-.5-1-1v-1"}]], "flag": [["path", {"d": "M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"}]], "user-round-minus": [["path", {"d": "M2 21a8 8 0 0 1 13.292-6"}], ["circle", {"cx": "10", "cy": "8", "r": "5"}], ["path", {"d": "M22 19h-6"}]], "heart-handshake": [["path", {"d": "M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762"}]], "list": [["path", {"d": "M3 5h.01"}], ["path", {"d": "M3 12h.01"}], ["path", {"d": "M3 19h.01"}], ["path", {"d": "M8 5h13"}], ["path", {"d": "M8 12h13"}], ["path", {"d": "M8 19h13"}]], "copy": [["rect", {"width": "14", "height": "14", "x": "8", "y": "8", "rx": "2", "ry": "2"}], ["path", {"d": "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]], "mouse": [["rect", {"x": "5", "y": "2", "width": "14", "height": "20", "rx": "7"}], ["path", {"d": "M12 6v4"}]], "arrow-right": [["path", {"d": "M5 12h14"}], ["path", {"d": "m12 5 7 7-7 7"}]], "camera-off": [["path", {"d": "M14.564 14.558a3 3 0 1 1-4.122-4.121"}], ["path", {"d": "m2 2 20 20"}], ["path", {"d": "M20 20H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 .819-.175"}], ["path", {"d": "M9.695 4.024A2 2 0 0 1 10.004 4h3.993a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v7.344"}]], "mic-off": [["path", {"d": "M12 19v3"}], ["path", {"d": "M15 9.34V5a3 3 0 0 0-5.68-1.33"}], ["path", {"d": "M16.95 16.95A7 7 0 0 1 5 12v-2"}], ["path", {"d": "M18.89 13.23A7 7 0 0 0 19 12v-2"}], ["path", {"d": "m2 2 20 20"}], ["path", {"d": "M9 9v3a3 3 0 0 0 5.12 2.12"}]], "camera": [["path", {"d": "M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"}], ["circle", {"cx": "12", "cy": "13", "r": "3"}]], "video-off": [["path", {"d": "M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196"}], ["path", {"d": "M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"}], ["path", {"d": "m2 2 20 20"}]], "phone-off": [["path", {"d": "M10.1 13.9a14 14 0 0 0 3.732 2.668 1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2 18 18 0 0 1-12.728-5.272"}], ["path", {"d": "M22 2 2 22"}], ["path", {"d": "M4.76 13.582A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 .244.473"}]], "upload": [["path", {"d": "M12 3v12"}], ["path", {"d": "m17 8-5-5-5 5"}], ["path", {"d": "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}]], "badge": [["path", {"d": "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}]], "square": [["rect", {"width": "18", "height": "18", "x": "3", "y": "3", "rx": "2"}]], "play": [["path", {"d": "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]], "arrow-up": [["path", {"d": "m5 12 7-7 7 7"}], ["path", {"d": "M12 19V5"}]], "moon-star": [["path", {"d": "M18 5h4"}], ["path", {"d": "M20 3v4"}], ["path", {"d": "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"}]], "scroll-text": [["path", {"d": "M15 12h-5"}], ["path", {"d": "M15 8h-5"}], ["path", {"d": "M19 17V5a2 2 0 0 0-2-2H4"}], ["path", {"d": "M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"}]], "flask-conical": [["path", {"d": "M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"}], ["path", {"d": "M6.453 15h11.094"}], ["path", {"d": "M8.5 2h7"}]], "arrow-left": [["path", {"d": "m12 19-7-7 7-7"}], ["path", {"d": "M19 12H5"}]], "sparkles": [["path", {"d": "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"}], ["path", {"d": "M20 2v4"}], ["path", {"d": "M22 4h-4"}], ["circle", {"cx": "4", "cy": "20", "r": "2"}]], "house": [["path", {"d": "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}], ["path", {"d": "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]], "flame": [["path", {"d": "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"}]], "user-round": [["circle", {"cx": "12", "cy": "8", "r": "5"}], ["path", {"d": "M20 21a8 8 0 0 0-16 0"}]], "book-open": [["path", {"d": "M12 7v14"}], ["path", {"d": "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}]], "settings-2": [["path", {"d": "M14 17H5"}], ["path", {"d": "M19 7h-9"}], ["circle", {"cx": "17", "cy": "17", "r": "3"}], ["circle", {"cx": "7", "cy": "7", "r": "3"}]], "receipt-text": [["path", {"d": "M13 16H8"}], ["path", {"d": "M14 8H8"}], ["path", {"d": "M16 12H8"}], ["path", {"d": "M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z"}]], "circle-help": [["circle", {"cx": "12", "cy": "12", "r": "10"}], ["path", {"d": "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"}], ["path", {"d": "M12 17h.01"}]], "heart": [["path", {"d": "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"}]], "x": [["path", {"d": "M18 6 6 18"}], ["path", {"d": "m6 6 12 12"}]]};const ico=n=>`<svg class="ui-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${(uiIconPaths[n]||uiIconPaths["circle-help"]).map(([tag,attrs])=>`<${tag} ${Object.entries(attrs).map(([k,v])=>`${k}="${v}"`).join(" ")}></${tag}>`).join("")}</svg>`;
// Original rounded vector symbols shared by the live lobby and room controls.
function actionGlyph(name){
 const shapes={
  play:'<path d="M10 6.8c0-1.5 1.6-2.4 2.9-1.6l14 9.2c1.2.8 1.2 2.4 0 3.2l-14 9.2c-1.3.8-2.9-.1-2.9-1.6Z" fill="currentColor"/><path d="m14 10 4 2.6" stroke="var(--action-detail,#fff)" stroke-width="2" stroke-linecap="round"/>',
  listen:'<path d="M5.5 19v-4a10.5 10.5 0 0 1 21 0v4" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><rect x="3.8" y="16" width="7.4" height="12" rx="3.7" fill="currentColor"/><rect x="20.8" y="16" width="7.4" height="12" rx="3.7" fill="currentColor"/><path d="M13.6 17v3m4.8-3v3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="m24.8 3 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z" fill="var(--action-detail,#fff)"/>',
  broadcast:'<rect x="2.5" y="9" width="21" height="19" rx="6.5" fill="currentColor"/><path d="m24 14 5-3c1-.6 1.5-.1 1.5.9v13.2c0 1-.5 1.5-1.5.9l-5-3Z" fill="currentColor"/><path d="M9 16v4m8-4v4" stroke="var(--action-detail,#fff)" stroke-width="2.4" stroke-linecap="round"/><path d="M9 5c2.7-1.4 5.3-1.4 8 0" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  mic:'<rect x="11" y="3" width="10" height="18" rx="5" fill="currentColor"/><path d="M6.5 15.5v1a9.5 9.5 0 0 0 19 0v-1M16 26v4m-4 0h8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M16 7v4" stroke="var(--action-detail,#0b2230)" stroke-width="2" stroke-linecap="round"/>',
  follow:'<path d="M16 28S3 20.1 3 11.8C3 5.3 11.2 2.5 16 8c4.8-5.5 13-2.7 13 3.8C29 20.1 16 28 16 28Z" fill="var(--heart-fill,none)" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>',
  letter:'<path d="M12 15H3m7 5H1.5m8 5H5" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><rect x="10" y="8" width="20" height="19" rx="5" fill="var(--action-detail,#fff4c6)" stroke="currentColor" stroke-width="1.7"/><path d="m13.5 13 5 4c.9.7 2.1.7 3 0l5-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  pause:'<rect x="7" y="5" width="7" height="22" rx="3" fill="currentColor"/><rect x="19" y="5" width="7" height="22" rx="3" fill="currentColor"/>'
 };
 return `<svg class="action-glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">${shapes[name]||shapes.listen}</svg>`;
}

const photoAssets=["../素材/06-photos/portrait-theo-everyday.avif", "../素材/06-photos/portrait-cleo-city-walk.avif", "../素材/06-photos/portrait-june-sunshine.avif", "../素材/06-photos/portrait-mia-vintage.avif", "../素材/06-photos/portrait-luna-winter.avif", "../素材/06-photos/portrait-sofia-snow-day.avif", "../素材/06-photos/scene-moss-sledding.avif", "../素材/06-photos/portrait-elliot-snow-forest.avif", "../素材/06-photos/portrait-river-winter.avif"];
const availablePhotos=[1,3,5,6,7,8,9,11,12];
// Older local drafts keep working when their sample image is retired.
const photoRedirects={0:5,2:3,4:6,10:11};
const fireArt="../素材/05-scene-backgrounds/community-campfire.webp";
const photos=Array.from({length:13},(_,i)=>photoAssets[availablePhotos.indexOf(photoRedirects[i]??i)]);
const mascot=(i,size=0)=>`<span class="mascot m${i}" style="--m:${i};${size?`width:${size}px;height:${size}px`:``}" aria-hidden="true"></span>`;
const allMoments=[
{id:7,photo:7,name:'Luna',title:'A softer kind of winter.',tag:'Winter'},
{id:0,photo:0,name:'June',title:'No plans. Just sunshine.',tag:'Outdoors'},
{id:4,photo:4,name:'Mia',title:'A little vintage soul.',tag:'Style'},
{id:9,photo:9,name:'River',title:'The best way down.',tag:'Adventure'},
{id:2,photo:2,name:'Cleo',title:'Chasing the last light.',tag:'Sunset'},
{id:11,photo:11,name:'Elliot',title:'The world went quiet.',tag:'Winter'},
{id:5,photo:5,name:'June',title:'Small things. Big smile.',tag:'Little joys'},
{id:1,photo:1,name:'Theo',title:'Sunday, unhurried.',tag:'Everyday'},
{id:8,photo:8,name:'Sofia',title:'Snow days, always.',tag:'Winter'},
{id:3,photo:3,name:'Cleo',title:'A pause in the city.',tag:'City walks'},
{id:6,photo:6,name:'Mia',title:'Meet me at the old place.',tag:'Vintage'},
{id:10,photo:10,name:'Alex',title:'One more run.',tag:'Adventure'},
{id:12,photo:12,name:'River',title:'Cold hands, warm heart.',tag:'Winter'}].filter(m=>availablePhotos.includes(m.photo));
const samplePublicBottle={id:'bottle:moss:nature',author:'Moss',topic:'Nature',photo:9,text:'We took the long way home and found a hill made for sledding. What little adventure made you smile today?'};
let selectedMoment=null, selectedPhoto=5, livePhoto=5;
const postTopics={7:['Photography','Nature'],9:['Nature','Travel'],11:['Photography','Nature'],1:['Coffee','Slow living'],8:['Travel'],3:['Travel','Photography'],6:['Art'],12:['Nature','Travel'],5:['Music','Slow living']};
// Rank only by explicit shared interests; never infer identity or use private school data.
function sharedInterests(name){
 const mine=state.profileDetails?.interests||[];
 return [...new Set((sampleProfiles[name]?.interests||[]).filter(t=>mine.includes(t)))];
}
function homeMoments(){
 const source=state.feed==='Mine'?(state.posts||[]):[...allMoments,...(state.posts||[])];
 const visible=source.filter(m=>(m.mine||(!isBlocked(m.name)&&!isHiddenContent('moment:'+m.id)))&&(state.feed!=='Saved'||(state.kept||[]).includes(m.id)));
 if(['Saved','Mine'].includes(state.feed))return visible;
 if(!profileReadyForDiscovery())return [];
 const interests=state.profileDetails?.interests||[];
 const topicScore=m=>[...new Set([m.tag,...(postTopics[m.id]||[])])].filter(t=>interests.includes(t)).length;
 return visible.filter(m=>m.mine||connectionStatus(m.name)!=='incoming').sort((a,b)=>(b.mine?0:sharedInterests(b.name).length)-(a.mine?0:sharedInterests(a.name).length)||topicScore(b)-topicScore(a));
}
function momentDetail(id){const m=[...allMoments,...(state.posts||[])].find(m=>m.id===id);if(!m||(!m.mine&&(isBlocked(m.name)||isHiddenContent('moment:'+id))))return toast('This content is hidden. Manage it in Safety.');selectedMoment=m;sheet('A little moment',`<div class="detail-meta"><button class="detail-author" data-a="moment-author" data-author-id="${m.id}" aria-label="View ${esc(m.name)} profile"><span class="avatar"><img src="${photos[m.photo]}" alt=""></span><span class="detail-author-name">${esc(m.name)}<small>${esc(m.tag||'My moment')}</small></span></button>${!m.mine?`<button class="iconbtn" data-a="moment-safety" aria-label="Report moment">${ico('ellipsis')}</button>`:''}</div><img class="photo-full" src="${photos[m.photo]}" alt="${esc(m.title)}"><p class="detail-caption small">${esc(m.title)}</p><div class="photo-actions">${!m.mine?`<button data-a="photo-reply">${ico('bird')} ${contactLabel(m.name)}</button>`:''}<button data-a="photo-save" aria-label="Save moment" aria-pressed="${(state.kept||[]).includes(m.id)}">${ico('bookmark')}</button>${m.mine?'<button data-a="post-edit" aria-label="Edit post">'+ico('pen-line')+'</button><button data-a="post-delete" aria-label="Delete post">'+ico('trash-2')+'</button>':''}</div>`)}
function publish(edit=false){
 const draft=edit?(state.editDrafts?.[selectedMoment.id]||{title:selectedMoment.title,photo:selectedMoment.photo}):{title:state.postDraft||'',photo:state.postPhoto};
 selectedPhoto=typeof draft.photo==='string'&&photos[draft.photo]?draft.photo:null;
 const history=(state.userPhotos||[]).filter(id=>photos[id]);
 sheet(edit?'Edit your moment':'A little piece of today',`<div class="post-photo-area">${selectedPhoto?`<img class="photo-full" id="dm-chosen" src="${photos[selectedPhoto]}" alt="Your selected photo"><button class="post-change" data-a="post-choose">Change photo</button>`:`<button class="post-photo-empty" data-a="post-choose">${ico('image-plus')}<strong>Choose a photo</strong></button>`}</div><input id="dm-photo-file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden><p id="dm-photo-error" class="error" role="alert"></p>${history.length?`<div class="post-history-heading"><h3>Your photos</h3></div><div class="choice-photos">${history.map((id,i)=>`<button data-user-photo="${esc(id)}" class="${id===selectedPhoto?'selected':''}" aria-label="Choose your photo ${i+1}"><img src="${photos[id]}" alt=""></button>`).join('')}</div>`:''}<label for="dm-caption">A few words</label><input id="dm-caption" maxlength="80" placeholder="A little moment worth keeping…" value="${esc(draft.title)}"><button class="primary spaced" data-a="${edit?'post-update':'post-add'}">${edit?'Save changes':'Post'}</button>`);
 overlay.dataset.postMode=edit?'edit':'new';overlay.dataset.editPostId=edit?String(selectedMoment.id):'';
}
let roomIsVideo=false,roomHost="June",liveMuted=true;
function roomFollowed(){return (state.followedHosts||(state.following?["June"]:[])).includes(roomHost)}
function videoRoomView(photo=livePhoto){
 livePhoto=[5,7].includes(photo)?photo:5;
 roomIsVideo=true;roomHost=livePhoto===7?'Luna':'June';
 const roomId='room:video:'+roomHost;
 if(isBlocked(roomHost)||isHiddenContent(roomId))return toast('This room is hidden. Manage it in Safety.');
 setSafetyContext('Live room',roomId,roomHost,roomHost+'’s live broadcast');
 sheet('Live room',`<div class="room-immersive video" data-room-kind="video">
  <video class="scene live-player" autoplay playsinline muted poster="${photos[livePhoto]}" aria-label="${roomHost}’s live player · no stream connected"></video>
  <div class="room-info">
   ${personAvatar(roomHost,photos[livePhoto])}
   <div class="room-identity"><h3>${roomHost}</h3><p class="live-room-badge"><span></span> BROADCAST OFFLINE</p></div>
   <div class="room-header-tools">
    <button class="room-tool follow-tool" data-a="follow" aria-pressed="${roomFollowed()}" aria-label="${roomFollowed()?'Unfollow':'Follow'} ${roomHost}">${actionGlyph('follow')}</button>
    <button class="room-tool" data-a="safety" aria-label="Report live room or block ${roomHost}">${ico('ellipsis')}</button>
   </div>
  </div>
  <div class="room-footer"><p class="live-source-status">This broadcast is offline.</p><div class="room-console live-console">
   <button class="live-sound" data-a="live-sound" aria-pressed="${liveMuted}" aria-label="${liveMuted?'Unmute':'Mute'} broadcast audio">${ico(liveMuted?'volume-x':'volume-2')}</button>
   <button class="live-cta hello-cta" data-a="room-hello"><span class="action-symbol">${actionGlyph('letter')}</span><span>Slow hello</span></button>
  </div></div>
 </div>`);
 const player=root.querySelector('.live-player');if(player)player.muted=liveMuted;
}
function roomView(video=false){
 if(video)return videoRoomView();
 roomIsVideo=false;roomHost='June';
 const roomId='room:campfire';
 if(isBlocked(roomHost)||isHiddenContent(roomId))return toast('This room is hidden. Manage it in Safety.');
 setSafetyContext('Audio room',roomId,roomHost,'Campfire');
 sheet('Campfire',`<div class="room-immersive" data-room-kind="audio">
 <img class="scene" src="${fireArt}" alt="Illustrated campfire">
 <div class="room-info">
  ${personAvatar(roomHost,photos[5])}
  <div class="room-identity"><h3>${roomHost}</h3><p id="dm-listening" data-on="0" aria-live="polite">Audio offline</p></div>
  <div class="room-header-tools">
   <button class="room-tool" data-a="mic" aria-label="Join in">${actionGlyph('mic')}</button>
   <button class="room-tool follow-tool" data-a="follow" aria-pressed="${roomFollowed()}" aria-label="${roomFollowed()?'Unfollow':'Follow'} ${roomHost}">${actionGlyph('follow')}</button>
   <button class="room-tool" data-a="safety" aria-label="Room safety">${ico('ellipsis')}</button>
  </div>
 </div>
 <div class="room-speech"><small>June</small>A little quiet, together.</div>${!isBlocked('Elliot')&&!isHiddenContent('speech:elliot:coffee')?'<button class="room-speech speech-report" data-a="speech-safety" aria-label="Report Elliot’s room message"><small>Elliot</small>First snow. Good coffee.</button>':''}
 <div class="room-footer"><div class="room-console">
  <button class="live-cta listen-cta" data-a="listen" aria-pressed="false" aria-label="Audio unavailable"><span class="action-symbol">${actionGlyph('listen')}</span><span class="action-label">Listen</span></button>
  <button class="live-cta hello-cta" data-a="room-hello"><span class="action-symbol">${actionGlyph('letter')}</span><span>Slow hello</span></button>
 </div></div>
 </div>`);
}

// Local prototype consent states. Never simulate acceptance of an outgoing request.
let selectedConnection='';
function connectionStatus(name){
 if(isBlocked(name))return 'blocked';
 const status=state.connections?.[name]||'none';
 if(status==='none'&&state.connectionMeta?.[name]?.retryAt>Date.now())return 'cooldown';
 if(status==='declined'&&state.connectionMeta?.[name]?.closedBy==='self')return 'none';
 if(status==='removed')return state.connectionMeta?.[name]?.retryAt>Date.now()?'cooldown':'none';
 const expires=state.connectionMeta?.[name]?.expiresAt;
 return ['pending','incoming'].includes(status)&&expires&&expires<=Date.now()?'expired':status;
}
function contactLabel(name){const s=connectionStatus(name);return s==='connected'?'Write':s==='pending'?'Pending':'Connect';}
function contactPerson(name){return allMoments.find(m=>m.name===name)||{name,photo:name==='Moss'?9:null,tag:'Nature'};}
function contactAvatar(name,photo){return photos[photo]?`<img src="${photos[photo]}" alt="">`:`<span class="profile-monogram" aria-hidden="true">${ico('user')}</span>`;}
function personAvatar(name,src='',own=false,extra=''){
 return `<button type="button" class="avatar person-avatar ${extra}" data-profile-person="${esc(name)}" data-profile-own="${own}" aria-label="View ${esc(name)} profile">${src?`<img src="${src}" alt="">`:`<span class="profile-monogram" aria-hidden="true">${ico('user')}</span>`}</button>`;
}
// These are fictional public profiles for the sample posts.
const sampleProfiles={
 Luna:{bio:'Finding little joys in winter days.',interests:['Winter','Nature','Photography'],age:'24',gender:'Woman',school:'Westmere College',showSchool:true,study:'Visual arts',occupation:'Photo editor',languages:'English, Arabic',outlook:'A familiar place can still surprise you if you slow down.',conversation:'Tell me about a photo you almost didn’t take.'},
 June:{bio:'Collecting stories and sunny afternoons.',interests:['Travel','Music','Photography'],age:'26',gender:'Woman',occupation:'Ceramic artist',languages:'English, Korean',outlook:'The things we make by hand are worth keeping.',conversation:'What’s playing in your studio?'},
 Elliot:{bio:'A quiet cup of coffee and a good story.',interests:['Books','Coffee','Nature'],age:'27',gender:'Man',school:'Northlake College',showSchool:true,study:'Literature',occupation:'Bookseller',languages:'English, French',outlook:'A good question can change the way you see a book.',conversation:'Which book would you lend to a friend?'},
 Sofia:{bio:'Always making time for a little adventure.',interests:['Winter','Travel','Photography'],occupation:'Illustrator',conversation:'Where do you go for a change of scenery?'},
 Moss:{bio:'Most at home on a trail or in a good book.',interests:['Nature','Books'],outlook:'Leave every trail a little better than you found it.'},
 River:{bio:'Cold hands, warm heart.',interests:['Winter','Adventure'],occupation:'Outdoor guide',languages:'English, Spanish'},
 Theo:{bio:'Taking the long way home.',interests:['Coffee','Slow living'],occupation:'Barista',conversation:'What does your perfect Sunday look like?'},
 Cleo:{bio:'Finding new corners in familiar cities.',interests:['Travel','Art'],study:'Architecture',outlook:'Walkable streets make room for small surprises.'},
 Mia:{bio:'Collecting pieces with a past.',interests:['Vintage','Art'],occupation:'Costume maker',conversation:'What’s the oldest thing you still wear?'}
};
const profileFacts=[['age','Age'],['gender','Gender'],['languages','Languages'],['school','School'],['study','Field of study'],['occupation','Occupation']];
function profileSections(profile){
 profile={...profile};if(profile.gender==='Self-described')profile.gender=profile.genderText||'';
 const rows=profileFacts.filter(([key])=>profile[key]&&(key!=='school'||profile.showSchool));
 const prompts=[['outlook','Something I believe'],['conversation','Ask me about']].filter(([key])=>profile[key]);
 const value=(key)=>`<span ${key==='gender'?'':'data-no-i18n'} dir="auto">${esc(profile[key])}</span>`;
 return (rows.length?`<section class="profile-facts"><h3>About me</h3><dl>${rows.map(([key,label])=>`<div><dt>${label}</dt><dd>${value(key)}</dd></div>`).join('')}</dl></section>`:'')+
 (prompts.length?`<section class="profile-prompts"><h3>In my words</h3>${prompts.map(([key,label])=>`<div><h4>${label}</h4><p data-no-i18n dir="auto">${esc(profile[key])}</p></div>`).join('')}</section>`:'');
}
function profileHero(name,src,profile,report){
 return `<div class="connection-person">${src?`<img src="${src}" alt="">`:`<div class="profile-lettermark" aria-hidden="true">${ico('user')}</div>`}<div class="connection-name"><h2 data-no-i18n dir="auto">${esc(name)}</h2>${report?`<button class="iconbtn" data-a="profile-safety" aria-label="Report or block ${esc(name)}">${ico('ellipsis')}</button>`:''}</div>${profile.bio?`<p class="connection-bio" data-no-i18n dir="auto">${esc(profile.bio)}</p>`:''}${profile.interests?.length?`<div class="connection-interests" aria-label="Interests">${profile.interests.map(i=>`<span>${esc(i)}</span>`).join('')}</div>`:''}</div>`;
}
function showMomentAuthor(id){
 const moment=[...(state.posts||[]),...allMoments].find(m=>m.id===id);
 if(!moment||(!moment.mine&&(isBlocked(moment.name)||isHiddenContent('moment:'+id))))return;
 if(moment.mine){ownPublicProfile();return}
 selectedMoment=moment;connectionDetail(moment.name,moment.id);
}
function ownPublicProfile(){
 const details={...(state.profileDetails||{}),bio:state.bio};details.age=details.showAge?ageFromBirthday(state.profileBirthDate):null;
 sheet('Your public profile',profileHero(state.name,photos[state.avatarId]||'',details,false)+profileSections(details)+'<button class="secondary spaced" data-a="edit">Edit profile</button>');
}
function connectionDetail(name,postId=null,preview=null){
 selectedConnection=name;
 const m=contactPerson(name),status=preview?.status||connectionStatus(name),profile=sampleProfiles[name]||{interests:m.tag?[m.tag]:[]};
 const copy={cooldown:'You can send a new request 24 hours after cancelling.',none:'',pending:`Waiting for ${esc(name)} to accept.`,incoming:'',connected:'',expired:'This request expired after 7 days.',declined:'This request is closed.',blocked:'Unblock this person in Privacy to connect.'};
 const note=preview?.note??(status==='pending'?state.connectionNotes?.[name]:status==='incoming'?state.connectionNotes?.[name]||'':'');
 const noteCard=note?`<div class="request-note"><h4>${status==='pending'?'Your introduction':'Their introduction'}</h4><p data-no-i18n dir="auto">${esc(note)}</p></div>`:'';
 let controls=['none','expired'].includes(status)?'<div class="profile-contact-actions"><button class="primary" data-a="request-intro">Connect</button></div>':status==='pending'?'<button class="secondary" data-a="request-cancel">Cancel request</button>':status==='incoming'?'<div class="profile-contact-actions"><button class="primary" data-a="request-accept">Accept</button><button class="secondary" data-a="request-decline">Decline</button></div>':status==='connected'?'<button class="primary" data-a="connection-write">Write a letter</button>':'';
 if(preview?.status==='pending')controls='<button class="secondary" data-design-next="request-cooldown">Cancel request</button>';
 const sourcePost=postId!==null&&selectedMoment?.id===postId&&selectedMoment.name===name
  ?`<button type="button" class="textbtn profile-view-post" data-moment="${esc(postId)}">View post</button>`:'';
 sheet('Profile',profileHero(name,photos[m.photo],profile,true)+sourcePost+`<section class="request-footer">${copy[status]?`<p class="connection-consent">${copy[status]}</p>`:""}${noteCard}${controls}<p id="dm-request-error" class="error" role="alert"></p></section>`+profileSections(profile));
}
function requestIntro(){
 if(!['none','expired'].includes(connectionStatus(selectedConnection)))return;
 const footer=overlay.querySelector('.request-footer');if(!footer)return;
 if(!footer.querySelector('.request-inline-editor')){
  footer.querySelector('.profile-contact-actions').hidden=true;
  footer.insertAdjacentHTML('beforeend',`<div class="request-inline-editor"><label for="dm-request-intro">Introduce yourself</label><textarea id="dm-request-intro" maxlength="240" placeholder="Hi! I’m … I also enjoy …" dir="auto" required aria-describedby="dm-request-error">${esc(state.introductionDrafts?.[selectedConnection]||'')}</textarea><div class="request-inline-actions"><button class="primary" data-a="request-send">Send request</button><button class="secondary" data-a="request-edit-cancel">Cancel</button></div></div>`);
 }
 footer.querySelector('#dm-request-intro').focus();
}

let requestSaving=false;
async function updateRequest(expected,next){
 const name=selectedConnection;
 if(requestSaving||connectionStatus(name)!==expected)return;
 const field=overlay.querySelector('#dm-request-intro');
 if(next==='pending'&&(!field||requireText('#dm-request-intro','dm-request-error','Write an introduction first.')||checkTextField('#dm-request-intro','dm-request-error')))return;
 if(next==='pending'){const day=new Date().toISOString().slice(0,10);const count=Object.values(state.connectionMeta||{}).filter(m=>m.requestedAt&&new Date(m.requestedAt).toISOString().slice(0,10)===day).length;if(count>=10){overlay.querySelector('#dm-request-error').textContent='Daily request limit reached. Try again tomorrow.';return;}}
 const previousConnections=state.connections,previousNotes=state.connectionNotes,previousMeta=state.connectionMeta,previousSent=state.sent;
 const notes={...previousNotes};
 if(field)notes[name]=field.value.trim();else delete notes[name];
 state.connectionMeta={...previousMeta,[name]:{requestedAt:next==='pending'?Date.now():(previousMeta?.[name]?.requestedAt||null),closedBy:['declined','removed'].includes(next)?'self':null,acceptedAt:next==='connected'?Date.now():(previousMeta?.[name]?.acceptedAt||null),updatedAt:Date.now(),retryAt:['none','removed'].includes(next)?Date.now()+86400000:null,expiresAt:next==='pending'?Date.now()+7*86400000:null}};
 const controls=[...overlay.querySelectorAll('button, textarea')].map(el=>[el,el.disabled]);
 requestSaving=true;controls.forEach(([el])=>el.disabled=true);
 if(expected==='connected'&&next==='removed')state.sent=state.sent.filter(m=>m.carrier===4||m.to.split(' · ')[0]!==name);
 state.connectionNotes=notes;state.connections={...previousConnections,[name]:next};
 try{await persistSafety();if(expected==='connected'&&next==='removed')resetViewHistory();if(['declined','removed'].includes(next))requestList();else connectionDetail(name);}
 catch{state.connections=previousConnections;state.connectionNotes=previousNotes;state.connectionMeta=previousMeta;state.sent=previousSent;overlay.querySelector('#dm-request-error').textContent='Could not save the request. Try again.';}
 finally{requestSaving=false;controls.forEach(([el,disabled])=>{if(el.isConnected)el.disabled=disabled;});}
}
let connectionListSection='penpals';
function requestList(section=connectionListSection){
 connectionListSection=['penpals','received','sent'].includes(section)?section:'penpals';
 const all=Object.keys(state.connections||{}),incoming=all.filter(n=>connectionStatus(n)==='incoming');
 const names=all.filter(n=>connectionListSection==='received'?connectionStatus(n)==='incoming':connectionListSection==='sent'?['pending','expired'].includes(connectionStatus(n))&&!!state.connectionMeta?.[n]?.requestedAt:connectionStatus(n)==='connected');
 const tabs=[['penpals','Pen pals','connections-penpals'],['received','Requests','received-requests'],['sent','Sent','sent-requests']];
 const navigation=`<div class="tabs connection-tabs" role="tablist" aria-label="Connections">${tabs.map(([id,label,action])=>`<button type="button" role="tab" aria-selected="${connectionListSection===id}" class="${connectionListSection===id?'active':''}" data-a="${action}"><span>${label}</span>${id==='received'&&incoming.length?`<span class="connection-count">${incoming.length}</span>`:''}</button>`).join('')}</div>`;
 const rows=names.map(n=>{const m=contactPerson(n),status=connectionStatus(n),note=connectionListSection==='penpals'?sampleProfiles[n]?.bio||'':state.connectionNotes?.[n]||'';return `<button class="mailrow" data-connection="${esc(n)}"><div class="avatar">${contactAvatar(n,m.photo)}</div><div class="grow"><h3 data-no-i18n>${esc(n)}</h3>${note?`<p class="connection-list-note" data-no-i18n>${esc(note)}</p>`:status==='expired'?'<p>Expired</p>':''}</div>${ico('chevron-right')}</button>`}).join('');
 const empty=connectionListSection==='received'?'No requests yet':connectionListSection==='sent'?'No sent requests':'No pen pals yet';
 sheet('Connections',navigation+(rows||`<div class="saved-empty">${mascot(0,112)}<h2>${empty}</h2>${connectionListSection==='penpals'?'<button class="primary spaced" data-a="find-pen-pals">Explore moments</button>':''}</div>`));
}
function emptyMoments(){const mine=state.feed==='Mine',saved=state.feed==='Saved';return `<div class="empty social-empty">${mascot(2,72)}<h2>${mine?'Your first moment':saved?'No saved moments':'No moments here'}</h2><button class="primary spaced" data-a="${mine?'publish':saved?'all-moments':'blocked'}">${mine?'Share a photo':saved?'Explore moments':'Privacy'}</button></div>`;}
function requireConnection(){
 if(state.carrier===4)return false; // Signed public topic post, never a private match.
 const recipient=root.querySelector('#dm-to')?.value.split(' · ')[0];
 if(!recipient||connectionStatus(recipient)!=='connected'){
  const error=root.querySelector('#dm-error');if(error)error.textContent='Connect before sending a letter.';return true;
 }
 return false;
}
function connectionExplanation(){
 let note=content.querySelector('#dm-connection-explainer');if(!note){note=document.createElement('p');note.id='dm-connection-explainer';note.className='inline-explainer';note.textContent='Shared interests come first. Connect before exchanging letters.';content.querySelector('.social-tabs')?.after(note);}else note.hidden=!note.hidden;
 content.querySelector('[data-a="connection-info"]')?.setAttribute('aria-expanded',String(!note.hidden));
}

function profileReadyForDiscovery(){return !!(state.profileDetails&&state.bio?.trim()&&state.profileDetails.interests?.length);}
function incompleteProfileHome(){return `<div class="profile-discovery-empty"><img src="${commerceAssets.profileIncomplete}" alt="A courier pigeon beside a personal profile card"><h2>A little more you.</h2><p>Add an introduction and an interest to find pen pals.</p><button class="primary" data-a="complete-profile">Complete profile</button></div>`;}

const carriers=[{name:'Pigeon',icon:'bird',max:500,time:'2–12 hours',route:'City to city',discovery:'Your pen pal',desc:'A little distance. A little anticipation.',rule:'Delivery takes 2 hours + 1 hour per 500 km, capped at 12 hours. Choose a city; precise location is never needed.'},{name:'Night bat',icon:'moon-star',max:280,time:'18:00–06:00',route:'After-dark route',discovery:'Your pen pal',desc:'Some thoughts only come out at night.',rule:'Departs at 18:00 in your selected time zone. Two hours of night flight; daytime pauses the journey.'},{name:'Long letter',icon:'scroll-text',max:5000,time:'Tomorrow, 09:00',route:'Daily post',discovery:'Sealed envelope',desc:'For everything a quick message cannot hold.',rule:'Delivered the next day at 09:00 in the recipient’s selected time zone. A sealed letter, opened in one quiet moment.'},{name:'Whisper',icon:'wind',max:120,time:'6 hours',route:'One word at a time',discovery:'Slow reveal',desc:'Let the words find their own pace.',rule:'Words appear at equal intervals over 6 hours. Nothing disappears after reading. '},{name:'Bottle',icon:'flask-conical',max:300,time:'Within 24 hours',route:'Topic shelf',discovery:'Browse signed posts',desc:'A small thought, a whole ocean of possibility.',rule:'Choose a topic shelf. Your signed note appears within 24 hours for readers to browse. Private letters require an accepted connection request. No random or anonymous pairing.'}];
let state={page:'home',carrier:2,tab:'Inbox',draft:'',sent:[],saved:false,blocked:false,name:'River',bio:'Collecting little moments.',following:false,version:2,...(window.openai?.widgetState?.privateContent?.version===2?window.openai.widgetState.privateContent:{})};let currentMail=null,timer=null,toastTimer=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){window.openai?.setWidgetState?.({modelContent:{page:state.page,carrier:carriers[state.carrier].name},privateContent:JSON.parse(JSON.stringify(state))})?.catch(()=>{});}
function icons(){positionReportAction();if(globalThis.lucide)lucide.createIcons({attrs:{width:20,height:20}});root.querySelectorAll('button').forEach(b=>b.classList.add('cursor-interaction'));}
function toast(t){const el=root.querySelector('#dm-toast');el.textContent=t;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,3200)}
function close(){resetViewHistory();content.inert=false;nav.inert=false;clearInterval(timer);overlay.hidden=true;overlay.innerHTML='';}
function sheet(title,body){root.querySelector('#dm-toast').hidden=true;content.inert=true;nav.inert=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','dm-sheet-title');clearInterval(timer);overlay.innerHTML=`<div class="sheet-header"><button class="iconbtn" data-a="close" aria-label="Close">${ico('arrow-left')}</button><h2 id="dm-sheet-title">${title}</h2><span style="width:44px"></span></div>${body}`;overlay.hidden=false;overlay.scrollTop=0;icons();}
function header(title,action='rules',icon='sparkles'){return `<header><div class="brand">${title}<span class="logo-dot">.</span></div><button class="iconbtn" data-a="${action}" aria-label="${action==='rules'?'Messenger rules':action==='new-letter'?'Write a message':action==='publish'?'Share a moment':'Settings'}">${ico(icon)}</button></header>`}
const brandWordmark=()=>`<svg class="brand-wordmark" viewBox="0 0 184 54" role="img" aria-label="Doemet"><text x="1" y="41" fill="currentColor" font-family="ui-rounded, SF Pro Rounded, Arial Rounded MT Bold, system-ui, sans-serif" font-size="46" font-weight="900" letter-spacing="-2.8">doemet</text><path d="M170 19C173 19 173 24 177 24C173 24 173 29 170 29C167 29 167 24 163 24C167 24 167 19 170 19Z" fill="#ff80d4"/><path d="M154 42q8 4 17-2" fill="none" stroke="#c79aff" stroke-width="3.5" stroke-linecap="round"/></svg>`;
const navIcons={"home": "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"tab-icon\" width=\"36\" height=\"36\" viewBox=\"0 0 36 36\" fill=\"none\" aria-hidden=\"true\" focusable=\"false\">\n  <defs><linearGradient id=\"dm-planet-body\" x1=\"11\" y1=\"6\" x2=\"25\" y2=\"31\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"var(--tab-top,#a4f7f4)\"/><stop offset=\"1\" stop-color=\"var(--tab-bottom,#44d6ea)\"/></linearGradient></defs>\n  <path d=\"M26.5 7.2c4-1.1 6.1-.6 6.4 1.2.4 2.3-2.2 6-6.3 9.7\" stroke=\"var(--tab-detail,#ffe387)\" stroke-width=\"2.8\" stroke-linecap=\"round\"/>\n  <path d=\"M30.3 18c0 7.3-4.8 12.4-12.3 12.4S5.7 25.3 5.7 18 10.5 5.6 18 5.6 30.3 10.7 30.3 18Z\" fill=\"url(#dm-planet-body)\"/>\n  <path d=\"M8.5 13.8c1.4-4 4.6-6 8.6-6.1\" stroke=\"var(--tab-sheen,#ffffff)\" stroke-opacity=\"var(--tab-shine-opacity,.8)\" stroke-width=\"1.2\" stroke-linecap=\"round\"/>\n  <path d=\"M6.3 21.4c-2.7 3.2-3.9 5.8-3.2 7.1 1.5 2.8 10.7-.9 20.5-8.3\" stroke=\"var(--tab-detail,#ffe387)\" stroke-width=\"2.8\" stroke-linecap=\"round\"/>\n  <path d=\"m14.4 13.5-.7 3.3m7.2-4.3-.7 3.3\" stroke=\"var(--tab-accent,#07576b)\" stroke-width=\"2.7\" stroke-linecap=\"round\"/>\n</svg>\n", "camp": "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"tab-icon\" width=\"36\" height=\"36\" viewBox=\"0 0 36 36\" fill=\"none\" aria-hidden=\"true\" focusable=\"false\">\n  <defs><linearGradient id=\"dm-live-body\" x1=\"10\" y1=\"7\" x2=\"24\" y2=\"30\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"var(--tab-top,#a4f7f4)\"/><stop offset=\"1\" stop-color=\"var(--tab-bottom,#44d6ea)\"/></linearGradient></defs>\n  <path d=\"m24 14.2 6.7-4.1c1.4-.9 2.8-.1 2.8 1.6v12.6c0 1.7-1.4 2.5-2.8 1.6L24 21.8Z\" fill=\"var(--tab-detail,#ffe387)\"/>\n  <path d=\"M3 14c0-4.6 2.4-7 7-7h10c4.6 0 7 2.4 7 7v8c0 4.6-2.4 7-7 7H10c-4.6 0-7-2.4-7-7Z\" fill=\"url(#dm-live-body)\"/>\n  <path d=\"M6 13.8c0-2.6 1.3-4 4-4h7\" stroke=\"var(--tab-sheen,#ffffff)\" stroke-opacity=\"var(--tab-shine-opacity,.8)\" stroke-width=\"1.2\" stroke-linecap=\"round\"/>\n  <path d=\"M10.6 16.1v3.3m8.8-3.3v3.3\" stroke=\"var(--tab-accent,#07576b)\" stroke-width=\"2.8\" stroke-linecap=\"round\"/>\n</svg>\n", "letters": "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"tab-icon\" width=\"36\" height=\"36\" viewBox=\"0 0 36 36\" fill=\"none\" aria-hidden=\"true\" focusable=\"false\">\n  <defs><linearGradient id=\"dm-letter-body\" x1=\"10\" y1=\"7\" x2=\"25\" y2=\"30\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"var(--tab-top,#a4f7f4)\"/><stop offset=\"1\" stop-color=\"var(--tab-bottom,#44d6ea)\"/></linearGradient></defs>\n  <path d=\"M3.2 14c0-4.7 2.3-7 7-7h15.6c4.7 0 7 2.3 7 7v8c0 4.7-2.3 7-7 7H10.2c-4.7 0-7-2.3-7-7Z\" fill=\"url(#dm-letter-body)\"/>\n  <path d=\"M6.2 13c0-2.3 1.6-3.5 4.2-3.5h13\" stroke=\"var(--tab-sheen,#ffffff)\" stroke-opacity=\"var(--tab-shine-opacity,.8)\" stroke-width=\"1.2\" stroke-linecap=\"round\"/>\n  <path d=\"m8 13.7 7.6 5.8c1.4 1.1 3.4 1.1 4.8 0l7.6-5.8\" stroke=\"var(--tab-accent,#07576b)\" stroke-width=\"2.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n  <path d=\"m7.8 25 6.4-5m14 5-6.4-5\" stroke=\"var(--tab-accent,#07576b)\" stroke-opacity=\".28\" stroke-width=\"1\" stroke-linecap=\"round\"/>\n  <circle cx=\"18\" cy=\"20\" r=\"2.3\" fill=\"var(--tab-detail,#ffe387)\"/>\n</svg>\n", "me": "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"tab-icon\" width=\"36\" height=\"36\" viewBox=\"0 0 36 36\" fill=\"none\" aria-hidden=\"true\" focusable=\"false\">\n  <defs><linearGradient id=\"dm-me-body\" x1=\"11\" y1=\"6\" x2=\"26\" y2=\"31\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"var(--tab-top,#a4f7f4)\"/><stop offset=\"1\" stop-color=\"var(--tab-bottom,#44d6ea)\"/></linearGradient></defs>\n  <path d=\"M4 21.1c0-4.7 1.5-11 4.2-14.6 1.4-1.9 3.6-1 5.6.5l2.1 1.6c1.3 1 2.9 1 4.2 0L22.2 7c2-1.5 4.2-2.4 5.6-.5C30.5 10.1 32 16.4 32 21.1c0 6.4-5.3 9.6-14 9.6S4 27.5 4 21.1Z\" fill=\"url(#dm-me-body)\"/>\n  <path d=\"M7 17.1c.4-3.2 1.3-6.4 2.8-8.7\" stroke=\"var(--tab-sheen,#ffffff)\" stroke-opacity=\"var(--tab-shine-opacity,.8)\" stroke-width=\"1.2\" stroke-linecap=\"round\"/>\n  <path d=\"M13 18.3v3.6m10-3.6v3.6\" stroke=\"var(--tab-accent,#07576b)\" stroke-width=\"2.8\" stroke-linecap=\"round\"/>\n  <path d=\"M15.5 10.5c1.7.8 3.3.8 5 0\" stroke=\"var(--tab-detail,#ffe387)\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>\n</svg>\n"};
// Each button is one die-cut illustration. The face mirrors with the artwork in RTL.
function stickerFace(kind){
 const isBubble=kind==='connect';
 const outline=isBubble
  ? 'M22 14L31 14L34 5Q35 2 38 5L49 13L137 9Q155 8 156 26L157 51Q158 69 141 70L26 74Q6 75 5 58L4 33Q3 16 22 14Z'
  : 'M23 10L139 12Q155 12 156 29L155 55Q155 71 140 72L23 75Q6 75 5 59L4 30Q4 10 23 10Z';
 return `<svg class="sticker-face" viewBox="0 0 161 85" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="sticker-${kind}" x2="1" y2=".16"><stop stop-color="var(--sticker-start)"/><stop offset=".5" stop-color="var(--sticker-mid)"/><stop offset="1" stop-color="var(--sticker-end)"/></linearGradient></defs><path d="${outline}" fill="url(#sticker-${kind})" stroke="#fff9ef" stroke-width="3.2" stroke-linejoin="round"/></svg>`;
}
function toggleHomeSave(button){
 const id=Number(button.dataset.homeSave),kept=state.kept||[],saved=!kept.includes(id);
 state.kept=saved?[...kept,id]:kept.filter(key=>key!==id);save();
 if(state.feed==='Saved'&&!saved){
  render();
  (content.querySelector('.photo-save-float')||content.querySelector('[data-feed="Saved"]'))?.focus({preventScroll:true});
 }else{
  button.setAttribute('aria-pressed',String(saved));
  button.setAttribute('aria-label',saved?'Unsave moment':'Save moment');
 }
}
function render(){if(state.page==='moments')state.page='home';close();root.querySelector("#dm-toast").hidden=true;root.dataset.screen=state.page;const c=carriers[state.carrier];nav.innerHTML=[['home','Discover'],['camp','Live'],['letters','Letters'],['me','Me']].map(([p,t])=>`<button type="button" data-page="${p}" aria-label="${t}" class="${state.page===p?'active':''}" ${state.page===p?'aria-current="page"':''}>${navIcons[p]}</button>`).join('');
if(state.page==='home'){
const list=homeMoments();const m=list[(state.exploreIndex||0)%Math.max(list.length,1)];
content.innerHTML=`<div class="pad"><header><div class="brand">${brandWordmark()}</div><div class="row" style="gap:4px"><button class="iconbtn" data-a="publish" aria-label="Share a moment">${ico('plus')}</button></div></header><div class="social-tabs">${['For you','Saved','Mine'].map(t=>`<button data-feed="${t}" class="${(state.feed||'For you')===t?'selected':''}">${t==='For you'?'Moments':t}</button>`).join('')}<button class="connection-info" data-a="connection-info" aria-label="How connections work">${ico('info')}</button></div></div>${m?`<div class="social-photo"><button class="photo-open" ${m.mine?`data-moment="${m.id}"`:`data-a="moment-author" data-author-id="${m.id}"`} aria-label="${m.mine?'View your moment':'View '+esc(m.name)+' profile'}"><img src="${photos[m.photo]}" alt="${esc(m.title)}"><div class="person-caption"><span class="interest">${esc(m.tag||'My moment')}</span><h1>${esc(m.title)}</h1><span>${esc(m.name)} · Public moment</span></div></button><button class="photo-save-float" data-home-save="${m.id}" aria-label="${(state.kept||[]).includes(m.id)?'Unsave':'Save'} moment" aria-pressed="${(state.kept||[]).includes(m.id)}">${ico('bookmark')}</button><span class="photo-index">${(state.exploreIndex||0)%list.length+1} / ${list.length}</span></div><div class="social-buttons"><button class="social-cta cyan" data-a="home-hello">${stickerFace('connect')}${mascot(0)}<strong>${m.mine?'My moment':contactLabel(m.name)}</strong></button><button class="social-cta gold" data-a="next-moment">${stickerFace('next')}${mascot(2)}<strong>Next post</strong></button></div>`:((!['Saved','Mine'].includes(state.feed)&&!profileReadyForDiscovery())?incompleteProfileHome():emptyMoments())}`;
}
if(state.page==='moments'){const mine=state.feed==='Mine', saved=state.feed==='Saved';let list=mine?(state.posts||[]):allMoments.filter(m=>!(state.hiddenAuthors||[]).includes(m.name)&&(!saved||(state.kept||[]).includes(m.id)));content.innerHTML=`<div class="pad">${header('Moments','publish','plus')}<div class="feed-tools"><div class="tabs">${['For you','Saved','Mine'].map(t=>`<button data-feed="${t}" class="${(state.feed||'For you')===t?'active':''}">${t}</button>`).join('')}</div></div><div class="photo-grid editorial-feed">${list.map((m,i)=>`<button class="photo-tile ${i===0?'big':''}" data-moment="${m.id}"><img src="${photos[m.photo]}" alt="${esc(m.title)}"><span class="photo-caption">${esc(m.name)} ${ico('arrow-up-right')}</span></button>`).join('')}</div>${!list.length?'<div class="empty">Nothing here yet.</div>':''}</div>`;}
if(state.page==='camp')content.innerHTML=`<div class="live-layout"><header class="live-header"><span class="brand-chip">Live</span><button class="host-icon" data-a="host" aria-label="Go live">${actionGlyph('broadcast')}</button></header><div class="live-posters">${[5,7].filter(n=>!isBlocked(n===7?'Luna':'June')&&!isHiddenContent('room:video:'+(n===7?'Luna':'June'))).map((n)=>`<button class="live-poster" data-video="${n}" aria-label="Open ${n===7?'Luna':'June'} live room"><img src="${photos[n]}" alt="${n===7?'Winter':'June'} broadcast cover"><b class="live-label">Offline</b><span>${n===7?'Luna':'June'} ${ico('arrow-up-right')}</span></button>`).join('')}</div>${availableVoiceRooms().length>0?`<button class="lounge-card" data-a="room"><span class="lounge-copy"><strong>World plaza</strong><small>${ico('headphones')} Messages for everyone</small></span><span class="lounge-illustration" aria-hidden="true"></span>${ico('chevron-right')}</button>`:'<button class="lounge-card lounge-safety" data-a="safety-center"><span>Manage hidden rooms</span></button>'}</div>`;
if(state.page==='letters'){if(state.tab==='Saved')state.tab='Inbox';const mail=mailList();content.innerHTML=`<div class="pad"><header class="letters-header"><h2>Letters</h2><div class="row"><button class="iconbtn" data-a="connection-requests" aria-label="Connections">${ico('users')}</button><button class="iconbtn" data-a="new-letter" aria-label="Write a letter">${ico('pen-line')}</button></div></header><div class="tabs">${['Inbox','Travelling','Bottles'].map(t=>`<button data-tab="${t}" class="${state.tab===t?'active':''}">${t}</button>`).join('')}</div>${mail}</div>`;}
if(state.page==='me')content.innerHTML=`<div class="pad"><div class="cover-profile">${state.posts?.[0]?.photo&&photos[state.posts[0].photo]?`<img src="${photos[state.posts[0].photo]}" alt="Your latest moment">`:`<div class="profile-cover-blank" aria-hidden="true">${mascot(2,96)}</div>`}<button class="iconbtn" data-a="settings" aria-label="Settings">${ico('settings')}</button></div><div class="profile-inline">${personAvatar(state.name,photos[state.avatarId]||'',true)}<button data-a="edit">Edit profile</button></div><div class="profile-title"><div class="own-profile-heading"><h1>${esc(state.name)}</h1></div>${state.bio?`<p>${esc(state.bio)}</p>`:""}</div><div class="profile-links"><button data-a="saved">${ico('bookmark')} Saved</button><button data-a="draft">${ico('file-pen-line')} Drafts</button></div><button class="profile-wallet" data-a="wallet"><span class="profile-wallet-icon">${diamondArt()}</span><span class="profile-wallet-copy"><b>Wallet</b><small>Diamonds</small></span>${ico("chevron-right")}</button><div class="row between" style="margin-bottom:14px"><h3>My moments</h3>${state.posts?.length?`<button class="iconbtn" data-a="publish" aria-label="Share a moment">${ico("plus")}</button>`:''}</div><div class="photo-grid">${(state.posts||[]).map(m=>`<button class="photo-tile" data-moment="${m.id}" aria-label="${esc(m.title)}"><img src="${photos[m.photo]}" alt="${esc(m.title)}"></button>`).join('')||'<button class="profile-empty" data-a="publish">'+mascot(2,56)+'<span>Share a moment</span>'+ico('plus')+'</button>'}</div></div>`;
content.scrollTop=0;icons();}

function compose(fromRoom=false){
 const requestedName=(state.composeRecipient||'').split(' · ')[0];
 if(state.carrier!==4&&requestedName&&connectionStatus(requestedName)!=='connected')return connectionDetail(requestedName);
 if(state.carrier!==4&&!acceptedPenPals().length)return requestList();
 const c=carriers[state.carrier],pals=acceptedPenPals(),requested=state.composeRecipient||'',direct=connectionStatus(requested.split(' · ')[0])==='connected'?requested:'',person=direct.split(' · ')[0],portrait=allMoments.find(m=>m.name===person)?.photo??5,canWrite=state.carrier===4||pals.length>0;
 const target=state.carrier===4?(state.bottleTopic||bottleTopics[0]):direct||(pals[0]?pals[0]+' · pen pal':'');
 const key=draftKey(target);state.draft=messageDrafts()[key]?.text||'';
 // Preserve older local emoji attachments as ordinary message text when possible.
 const oldEmoji=voiceSticker(state.slowMediaDrafts?.[key]?.sticker)?.emoji;
 if(oldEmoji&&state.draft.length+oldEmoji.length<=c.max){state.draft+=oldEmoji;messageDrafts()[key]={...(messageDrafts()[key]||{}),text:state.draft,target,carrier:state.carrier,hasSticker:false,updatedAt:Date.now()};delete state.slowMediaDrafts[key].sticker;save();}
 const showPerson=direct&&state.composeSource!=='chooser';
 sheet(state.carrier===4?'Public bottle':'Say hello',`${showPerson&&state.carrier!==4?`<div class="compose-recipient">${personAvatar(person,photos[portrait])}<span id="dm-recipient">To ${esc(person)}</span><input type="hidden" id="dm-to" value="${esc(direct)}"></div>`:canWrite?`<label for="dm-to" style="margin-top:0">${state.carrier===4?'Topic':'Your pen pal'}</label><div class="select-wrap"><select id="dm-to">${state.carrier===4?bottleTopics.map(t=>`<option ${target===t?'selected':''}>${esc(t)}</option>`).join(''):pals.map(n=>`<option ${target.split(' · ')[0]===n?'selected':''}>${esc(n)} · pen pal</option>`).join('')}</select>${ico('chevron-down')}</div>${state.carrier===4?`<small class="select-preview" id="dm-recipient">Visible to everyone · signed by ${esc(state.name)}</small>`:'<span id="dm-recipient" hidden></span>'}`:''}
 <div class="send-method-header"><div><span>Messenger</span></div><button class="iconbtn messenger-info" data-a="rules" aria-label="Messenger rules">${ico('info')}</button></div>
 <div class="send-methods">${carriers.map((x,i)=>`<button data-compose-carrier="${i}" aria-pressed="${state.carrier===i}" class="${state.carrier===i?'selected':''}">${mascot(i,40)}<span>${['Pigeon','Bat','Letter','Whisper','Bottle'][i]}</span><small class="carrier-cost">${i<2?diamondPrice(messengerDiamonds, true):'Free'}</small></button>`).join('')}</div><div id="dm-messenger-rules" class="inline-explainer" hidden><p>${esc(messengerSummary(state.carrier))}</p></div>
 ${canWrite?stationeryEntry(key):''}
 ${canWrite?slowMediaComposer(target,key):''}
 ${canWrite?`<div class="slow-message-heading"><label for="dm-message">${state.carrier===4?"Your note":"Your letter"}</label><button class="iconbtn" data-a="slow-emoji-toggle" aria-label="Open emoji" aria-expanded="false" aria-controls="dm-slow-emoji">${ico('smile')}</button></div><div class="slow-message-editor"><textarea id="dm-message" maxlength="${c.max}" placeholder="Start with a hello…">${esc(state.draft)}</textarea><div id="dm-slow-emoji" class="emoji-popover" hidden></div></div>
 <div class="count"><span><b id="dm-count">${state.draft.length}</b> / ${c.max}</span></div><p id="dm-error" class="error" role="alert"></p>
 <button class="primary" data-a="send">${ico('send')} ${state.carrier===4?'Review public bottle':state.carrier<2?`<span>Review</span> ${diamondPrice(messengerDiamonds, true)}`:'Review letter'}</button>`:'<div class="notice">Letters begin after you both connect. Your draft is kept.</div><button class="primary spaced" data-a="connection-requests">View connections</button>'}`);
 overlay.dataset.fromRoom=String(fromRoom);overlay.dataset.messageKey=key;overlay.dataset.messageTarget=target;
}
function messengerSummary(index){return [
 '2–12 hours, based on your selected city.',
 'Two hours of night flight. Daytime pauses delivery.',
 'Tomorrow at 9 AM in your pen pal’s time zone.',
 'Words unfold over 6 hours. Photos open at the end.',
 'A signed public note, published after review.'
 ][index];}
function rules(){const note=overlay.querySelector('#dm-messenger-rules');if(!note)return;note.hidden=!note.hidden;overlay.querySelector('[data-a="rules"]')?.setAttribute('aria-expanded',String(!note.hidden));if(!note.hidden)note.scrollIntoView({block:'nearest'});}

function mailboxEmpty(tab='Inbox',fixture=false){
 const title=tab==='Saved'?'No saved letters':tab==='Travelling'?'No letters on the way':'No letters yet';
 return `<div class="mailbox-empty"><img src="${commerceAssets.emptyMailbox}" alt="" class="mailbox-empty-art"><h2>${title}</h2><button class="primary" ${tab==='Saved'?'data-tab="Inbox"':'data-a="new-letter"'}>${tab==='Saved'?'Explore letters':'Write a letter'}</button></div>`;
}
function mailList(){
 if(state.tab==='Bottles')return publicBottleShelf();
 const june=!isBlocked('June'),elliot=!isBlocked('Elliot')&&connectionStatus('Elliot')==='connected',moss=!isBlocked('Moss');
 if(state.tab==='Travelling')return `${state.sent.filter(m=>m.carrier!==4&&!isBlocked(m.to.split(' · ')[0])).map(m=>{const i=state.sent.indexOf(m);return `<button class="mailrow" data-sent="${i}"><div class="avatar">${ico(carriers[m.carrier].icon)}</div><div class="grow"><h3>${m.carrier===4?'Public · ':'To '}${esc(m.to)}</h3><p>${carriers[m.carrier].name} · Pending</p></div>${ico('chevron-right')}</button>`}).join('')}${june&&connectionStatus('June')==='connected'?`<div class="mail-person-row">${personAvatar('June',photos[5])}<button class="mailrow" data-a="journey"><div class="grow"><h3>June</h3><p>Flying to you · 2h 14m</p></div>${ico('bird')}</button></div>`:''}`||mailboxEmpty('Travelling');
 const rows=[];
 if(june&&!isHiddenContent('letter:june:postcard')&&(state.tab!=='Saved'||state.saved))rows.push(`<div class="mail-person-row">${personAvatar('June',photos[5])}<button class="mailrow" data-a="read"><div class="grow"><h3><span class="mail-name">June</span>${state.readLetters?.includes('letter:june:postcard')?'':'<span class="pill">New</span>'}</h3><p>A little sunshine for you.</p></div><img class="mail-thumb" src="${photos[5]}" alt="June’s postcard"></button></div>`);
 if(state.tab!=='Saved'){
  if(elliot&&!isHiddenContent('letter:elliot:whisper'))rows.push(`<div class="mail-person-row">${personAvatar('Elliot',photos[11])}<button class="mailrow" data-a="whisper"><div class="grow"><h3><span class="mail-name">Elliot</span></h3><p>A whisper is unfolding…</p></div>${ico('wind')}</button></div>`);

 }
 return rows.join('')||mailboxEmpty(state.tab);
}

function read(){currentMail='June';sheet('A letter from June',`<div class="row"><div class="avatar">J</div><div class="grow"><h3>June · Kyoto</h3><p class="small muted">Arrived</p></div><button class="iconbtn" data-a="safety" aria-label="Report or block June">${ico('ellipsis')}</button></div><div class="paper"><small>NOVEMBER 13 · PIGEON POST</small><p style="margin-top:20px">Dear River,<br><br>Today I took the long way home. There was a tiny bookshop with a cat asleep in the window.<br><br>I thought you might like that.<br>What made you smile today?<br><br>Warmly,<br>June</p></div><div class="actions"><button class="secondary" data-a="bookmark">${ico('bookmark')} ${state.saved?'Saved':'Keep letter'}</button><button class="primary" data-a="compose">Reply slowly</button></div>`)}
const actions={close,compose,rules,read,
journey:()=>sheet('A hello in flight',`<div class="big-token">${ico('bird')}</div><div class="center"><div class="eyebrow">PIGEON POST</div><h1 style="margin-top:12px">Somewhere between<br>here and you.</h1><p class="muted spaced">June’s letter · Kyoto → your city</p></div><div class="progress-track"><div style="width:62%"></div></div><div class="row between small"><span>Sealed with care</span><span style="color:var(--gold)">2h 14m left</span></div><div class="notice">Delivery tracking is unavailable.</div><button class="primary spaced" data-a="preview-arrival">View arrival</button><button class="secondary spaced" data-a="go-camp">Wait by the campfire</button>`),
'preview-arrival':read,'go-camp':()=>{state.page='camp';render();save()},
'draft':compose,'save-draft':()=>{save();close();toast('Draft kept for later in My nook.')},
send:()=>{const text=root.querySelector('#dm-message').value.trim();const err=root.querySelector('#dm-error');if(!text){err.textContent='Add a few words before sending your hello.';return}if(text.length>carriers[state.carrier].max){err.textContent='Your message is longer than this carrier can hold.';return}if(state.sent.some(m=>m.carrier===state.carrier)){err.textContent='This carrier is already travelling. Cancel its demo journey in Letters to send another.';return}state.sent.push({text,carrier:state.carrier,to:root.querySelector('#dm-to').value});state.draft='';save();sheet('Ready for the journey',`<div class="big-token">${ico(carriers[state.carrier].icon)}</div><h1 class="center">Your words are<br>in good company.</h1><p class="muted center spaced">Added to Travelling in this prototype.<br>No message was sent to another person.</p><div class="notice">${carriers[state.carrier].time} · ${carriers[state.carrier].route}</div><button class="primary" data-a="sent-list">View the journey</button><button class="secondary spaced" data-a="go-camp">Visit the campfire</button>`)},
'sent-list':()=>{state.page='letters';state.tab='Travelling';render();save()},bookmark:()=>{state.saved=!state.saved;save();read();toast(state.saved?'Kept in Saved letters.':'Removed from Saved letters.')},saved:()=>{state.page='letters';state.tab='Saved';render();save()},
whisper:()=>{sheet('Elliot’s whisper',`<div class="big-token">${ico('wind')}</div><div class="center"><div class="eyebrow">A WORD AT A TIME</div><h1>Quiet words.<br>Slowly unfolding.</h1></div><div class="paper" id="dm-whisper">Some</div><p class="small muted">Letter reveal</p><button class="primary spaced" data-a="reveal">Watch it unfold</button>`);},
reveal:()=>{clearInterval(timer);let n=1;const words='Some days the smallest moments leave the warmest memories. I hope today is gentle with you.'.split(' ');root.querySelector('[data-a="reveal"]').disabled=true;timer=setInterval(()=>{n++;const p=root.querySelector('#dm-whisper');if(p)p.textContent=words.slice(0,n).join(' ');if(n>=words.length){clearInterval(timer);toast('The whisper is fully revealed.')}},500)},
discover:()=>sheet('The reading shore',`<div class="big-token">${ico('flask-conical')}</div><h1 class="center">A thought found you.</h1><div class="paper"><small>MOSS · BOOKS & QUIET EVENINGS</small><p style="margin-top:20px">If your life had a reading nook, what would be outside its window?</p></div><p class="muted small">One reply per bottle. Profiles stay visible. A pen-pal connection starts only if you both accept.</p><button class="primary spaced" data-a="bottle-reply">Write one reply</button><button class="secondary spaced" data-a="safety">Report this bottle</button>`),
'bottle-reply':()=>{state.carrier=4;compose();root.querySelector('#dm-to').innerHTML='<option>Moss · reading shore</option>'},
room:()=>sheet('Letters by the fire',`<div class="room-stage"><span class="badge"><span class="live-dot"></span> LIVE DESIGN PREVIEW</span></div><div class="row between spaced"><div><h2>Letters by the fire</h2><p class="small muted">June’s audio lounge · story hour</p></div><button class="iconbtn" data-a="safety" aria-label="Room safety">${ico('shield-check')}</button></div><div class="wave">${[8,16,23,12,19,25,13,20,10].map(h=>`<b style="height:${h}px"></b>`).join('')}</div><p class="center small muted" id="dm-listening">Preview paused · no live audio connected</p><div class="listeners"><div class="avatar">J</div><div class="avatar lilac">E</div><div class="avatar">M</div><div class="avatar lilac">R</div></div><div class="actions"><button class="primary" data-a="listen">${ico('headphones')} Listen</button><button class="secondary" data-a="follow">${state.following?'Following':'Follow June'}</button></div><button class="textbtn" style="width:100%" data-a="mic">${ico('mic')} Request to speak</button><p class="small muted center">Listening never needs microphone access.</p><button class="secondary spaced" data-a="compose">Send the host a slow letter</button>`),
listen:()=>{const e=root.querySelector('#dm-listening');const on=e.dataset.on!=='1';e.dataset.on=on?'1':'0';e.textContent=on?'Audio unavailable':'Preview paused · no live audio connected';root.querySelector('[data-a="listen"]').innerHTML=ico(on?'pause':'headphones')+(on?' Pause':' Listen');icons()},follow:()=>{state.following=!state.following;save();root.querySelector('[data-a="follow"]').textContent=state.following?'Following':'Follow June'},
mic:()=>sheet('Share your voice',`<div class="big-token">${ico('mic')}</div><h1 class="center">A seat by the fire.</h1><p class="muted spaced">Microphone access is needed only when you speak. A host must approve your request before you join the stage.</p><div class="notice">Permission-flow preview. This prototype does not request your microphone or connect to a room.</div><button class="primary" data-a="mic-allow">Preview request</button><button class="secondary spaced" data-a="mic-deny">Keep listening</button>`),'mic-allow':()=>toast('Demo request noted. Host approval requires live services.'),'mic-deny':()=>{actions.room();toast('Microphone stays off. You can keep listening.')},
schedule:()=>sheet('Tomorrow by the fire',`<div class="big-token">${ico('video')}</div><h1>Postcards from Kyoto</h1><p class="muted spaced">A quiet video walk with June.<br>Tomorrow at 20:00 · your chosen time zone.</p><div class="notice">Scheduling and notification delivery are not connected. You can preview the reminder state.</div><button class="primary" data-a="reminder">Reminder details</button>`),reminder:()=>toast('Notifications are unavailable.'),
host:()=>sheet('Host a quiet room',`<label for="dm-room-name">Room title</label><input id="dm-room-name" maxlength="60" placeholder="A little room for…"><label for="dm-format">Room format</label><div class="select-wrap"><select id="dm-format"><option>Video · share your surroundings</option><option>Audio · stories & conversation</option></select>${ico('chevron-down')}</div><div class="notice">Hosts follow community rules, moderate the room and can remove participants. Camera and microphone permissions are requested only when going live.</div><button class="primary" data-a="host-preview">Preview room setup</button><p class="small muted spaced">Broadcasting, host verification and moderation services require integration.</p>`),'host-preview':()=>{if(!root.querySelector('#dm-room-name').value.trim()){toast('Give your room a title first.');return}toast('Room setup preview ready. Live service is not connected.')},
safety:()=>sheet('Keep this space kind',`<h1>Your comfort matters.</h1><p class="muted spaced">Reports and blocking are always free.</p><label for="dm-reason">Report reason</label><div class="select-wrap"><select id="dm-reason"><option>Harassment or bullying</option><option>Sexual or unsafe content</option><option>Spam or scam</option><option>Concern for someone’s safety</option></select>${ico('chevron-down')}</div><button class="primary spaced" data-a="report">View report</button><button class="secondary spaced" data-a="block">Block June in this demo</button><div class="notice">Demo reports are not submitted. Production needs server-side review, tracking, escalation and a verified support contact.</div>`),report:()=>sheet('Report preview',`<div class="big-token">${ico('shield-check')}</div><h1>Thanks for speaking up.</h1><p class="muted spaced">This is the report confirmation design. No report was submitted and no moderation action has been taken.</p><button class="primary spaced" data-a="close">Done</button>`),block:()=>{state.blocked=true;save();state.page='letters';state.tab='Inbox';render();toast('June hidden in this demo. Undo in Privacy.')},
blocked:()=>sheet('Privacy & safety',`<h2>Blocked people</h2><div class="notice">Blocking hides June’s letter locally. Real blocking must also prevent server-side contact and room interactions.</div>${state.blocked?'<button class="menurow" data-a="unblock"><span>June</span><span>Unblock</span></button>':'<p class="muted">No blocked people.</p>'}<h2 class="spaced">Location privacy</h2><p class="muted spaced">Routes use your selected city. We do not access GPS or contacts.</p>`),unblock:()=>{state.blocked=false;save();actions.blocked();toast('June unblocked.')},
edit:()=>sheet('Your little introduction',`<label for="dm-name">Display name</label><input id="dm-name" maxlength="50" value="${esc(state.name)}"><label for="dm-bio">A line about you</label><textarea id="dm-bio" maxlength="140">${esc(state.bio)}</textarea><button class="primary spaced" data-a="profile-save">Save profile</button>`),'profile-save':()=>{const n=root.querySelector('#dm-name').value.trim();if(!n){toast('Please add a display name.');return}state.name=n;state.bio=root.querySelector('#dm-bio').value.trim();save();render();toast('Profile updated in this prototype.')},
settings:()=>sheet('Settings & account',`${[['privacy','Privacy policy'],['terms','Terms of service'],['blocked','Blocked people'],['about','Support & prototype status'],['delete','Delete demo data']].map(([a,t])=>`<button class="menurow" data-a="${a}">${t}${ico('chevron-right')}</button>`).join('')}<div class="notice">You are exploring as a demo guest. No account has been created and no login session exists.</div>`),
privacy:()=>sheet('Privacy · prototype',`<h2>Your data in this demo</h2><p class="muted spaced">Messages, profile edits and preferences stay in this interactive prototype’s state. They are not sent to another person or a Doemet server. The Codex host may retain interaction state.</p><p class="muted spaced">No camera, microphone, precise location or contacts are accessed. Delete demo data clears this prototype’s saved state.</p><div class="notice">Before launch: confirm the operator, privacy contact, retention periods, international transfers, consent handling and account deletion process. This preview is not a production privacy policy.</div>`),
terms:()=>policyReader('terms'),
about:()=>sheet('Made for a slower world',`<h1>Doemet.</h1><p class="muted spaced">Five ways to send something meaningful. A campfire to keep you company while you wait.</p><div class="notice">Interactive concept · 375 × 812<br>Original GPT-generated artwork.<br>Sample letters and rooms; no real messaging, broadcasts, payments or reports.</div><h2>Before launch</h2><p class="muted spaced">Connect accounts, delivery scheduling, audio/video services, permission flows, moderation, support and data deletion. Confirm legal policies and age handling.</p><p class="muted spaced">Support contact has not been configured. No support request can be sent from this prototype.</p>`),
delete:()=>sheet('Delete demo data?',`<h1>A fresh page.</h1><p class="muted spaced">This clears your draft, demo outbox, profile changes, saved letters and preferences. It does not delete a real account.</p><button class="primary spaced" data-a="delete-confirm">Delete demo data</button><button class="secondary spaced" data-a="close">Keep everything</button>`),'delete-confirm':()=>{state={page:'home',carrier:0,tab:'Inbox',draft:'',sent:[],saved:false,blocked:false,name:'River',bio:'Collecting little moments.',following:false};save();render();toast('Demo data cleared.')}
};
const fullSend=actions.send;
Object.assign(actions,{
'connection-info':()=>connectionExplanation(),
'connection-requests':()=>requestList('penpals'),
'connections-penpals':()=>requestList('penpals'),
'received-requests':()=>requestList('received'),
'sent-requests':()=>requestList('sent'),
'request-intro':()=>requestIntro(),
'request-send':()=>updateRequest(connectionStatus(selectedConnection)==='expired'?'expired':'none','pending'),
'request-cancel':()=>updateRequest('pending','none'),
'request-accept':()=>updateRequest('incoming','connected'),
'request-decline':()=>updateRequest('incoming','declined'),
'connection-write':()=>{if(connectionStatus(selectedConnection)!=='connected')return;state.carrier=2;state.composeRecipient=selectedConnection+' · pen pal';compose()},
close:()=>{if(root.querySelector('#dm-message')&&overlay.dataset.fromRoom==='true')roomView(roomIsVideo);else{const scroll=content.scrollTop;render();content.scrollTop=scroll}},
send:()=>{if(requireConnection())return;const fromRoom=overlay.dataset.fromRoom==='true',before=state.sent.length;fullSend();if(fromRoom&&state.sent.length>before){roomView(roomIsVideo);toast('Saved to Travelling.')}},
'room-hello':()=>{if(connectionStatus(roomHost)!=='connected'){connectionDetail(roomHost);return}state.composeRecipient=roomHost+' · pen pal';state.carrier=2;compose(true)},
listen:()=>{const e=root.querySelector('#dm-listening');const on=e.dataset.on!=='1';e.dataset.on=on?'1':'0';e.textContent=on?'Audio offline':'Audio offline';const b=root.querySelector('[data-a="listen"]');b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Audio unavailable':'Audio unavailable');b.querySelector('.action-symbol').innerHTML=actionGlyph(on?'pause':'listen');b.querySelector('.action-label').textContent=on?'Pause':'Listen'},
 'live-sound':()=>{liveMuted=!liveMuted;const player=root.querySelector('.live-player');if(player)player.muted=liveMuted;const b=root.querySelector('[data-a="live-sound"]');if(!b)return;b.setAttribute('aria-pressed',String(liveMuted));b.setAttribute('aria-label',(liveMuted?'Unmute':'Mute')+' broadcast audio');b.innerHTML=ico(liveMuted?'volume-x':'volume-2');icons();},
follow:()=>{const on=!roomFollowed();state.followedHosts=state.followedHosts||(state.following?['June']:[]);state.followedHosts=on?[...state.followedHosts,roomHost]:state.followedHosts.filter(n=>n!==roomHost);const b=root.querySelector('[data-a="follow"]');b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Unfollow ':'Follow ')+roomHost);save()},
'home-hello':()=>{const list=homeMoments();selectedMoment=list[(state.exploreIndex||0)%list.length];if(selectedMoment.mine){momentDetail(selectedMoment.id);return}actions['photo-reply']()},
'next-moment':()=>{const list=homeMoments();state.exploreIndex=((state.exploreIndex||0)+1)%Math.max(1,list.length);save();render()},
'all-moments':()=>{state.feed='For you';state.exploreIndex=0;render();save()},
'new-letter':()=>{state.composeRecipient='';compose()},
'letter-june':()=>{state.composeRecipient='June · Kyoto';compose()},

room:()=>roomView(false),
'mic-deny':()=>{roomView(roomIsVideo);toast('Microphone stays off.')},
'video-room':()=>videoRoomView(),
publish:()=>publish(),
'my-posts':()=>{state.page='moments';state.feed='Mine';render();save()},
'post-add':()=>{const title=root.querySelector('#dm-caption').value.trim();if(!title){toast('Add a short caption first.');return}state.posts=state.posts||[];state.posts.unshift({id:Date.now(),photo:selectedPhoto,title,name:state.name,mine:true});state.postDraft='';state.page='moments';state.feed='Mine';save();render();toast('Saved.')},
'post-edit':()=>{selectedPhoto=selectedMoment.photo;publish(true)},
'post-update':()=>{const title=root.querySelector('#dm-caption').value.trim();if(!title){toast('Add a short caption first.');return}const m=state.posts.find(m=>m.id===selectedMoment.id);m.title=title;m.photo=selectedPhoto;save();momentDetail(m.id)},
'post-delete':()=>sheet('Delete this moment?',`<img class="photo-full" style="height:250px" src="${photos[selectedMoment.photo]}" alt="Your post"><button class="primary spaced" data-a="post-delete-confirm">Delete moment</button><button class="secondary spaced" data-a="post-back">Keep moment</button>`),
'post-back':()=>momentDetail(selectedMoment.id),
'post-delete-confirm':()=>{state.posts=state.posts.filter(m=>m.id!==selectedMoment.id);state.kept=(state.kept||[]).filter(i=>i!==selectedMoment.id);save();render();toast('Moment removed.')},
'photo-save':()=>{state.kept=state.kept||[];const id=selectedMoment.id;state.kept=state.kept.includes(id)?state.kept.filter(x=>x!==id):[...state.kept,id];save();momentDetail(id)},
'photo-reply':()=>{if(connectionStatus(selectedMoment.name)!=='connected'){connectionDetail(selectedMoment.name);return}state.carrier=2;state.composeRecipient=selectedMoment.name+' · pen pal';compose()},
'moment-safety':()=>sheet('A kinder space',`<h2>${esc(selectedMoment.name)}’s moment</h2><label for="dm-reason">Report reason</label><div class="select-wrap"><select id="dm-reason"><option>Harassment or bullying</option><option>Unsafe content</option><option>Spam or scam</option></select>${ico('chevron-down')}</div><button class="primary spaced" data-a="report">View report</button><button class="secondary spaced" data-a="hide-author">Hide ${esc(selectedMoment.name)} on this device</button><p class="small muted spaced">No report is submitted. Server moderation and support are not connected.</p>`),
'hide-author':()=>{state.hiddenAuthors=[...(state.hiddenAuthors||[]),selectedMoment.name];save();state.page='moments';state.feed='For you';render();toast('Author hidden. Undo in Privacy.')},
blocked:()=>sheet('Privacy & safety',`<h2>Hidden & blocked</h2>${state.blocked?'<button class="menurow" data-a="unblock"><span>June · letters</span><span>Unblock</span></button>':''}${(state.hiddenAuthors||[]).map(n=>`<button class="menurow" data-unhide="${esc(n)}"><span>${esc(n)} · moments</span><span>Unhide</span></button>`).join('')}${!state.blocked&&!(state.hiddenAuthors||[]).length?'<div class="empty">No blocked people.</div>':''}<div class="notice">Changes apply on this device.</div>`),
read:()=>openInboxPostcard(),
'preview-arrival':()=>actions.read(),
bookmark:()=>toggleInboxPostcardKeep(),
discover:()=>{const bottle=samplePublicBottle,m=contactPerson(bottle.author);sheet('On your shore',`<div class="detail-meta bottle-author-row"><button class="detail-author" data-a="bottle-author" aria-label="View Moss profile"><span class="avatar">${contactAvatar(bottle.author,m.photo)}</span><span class="detail-author-name"><span data-no-i18n>${esc(bottle.author)}</span><small><span>${esc(bottle.topic)}</span> · <span>Public bottle</span></small></span>${ico('chevron-right')}</button><button class="iconbtn" data-a="bottle-report" aria-label="Report bottle">${ico('ellipsis')}</button></div><button class="bottle-detail-photo" data-a="bottle-photo" aria-label="View photo"><img src="${photos[bottle.photo]}" alt="Snowy adventure postcard"></button><div class="paper bottle-words" data-no-i18n dir="auto">${esc(bottle.text)}</div><div class="photo-actions"><button data-a="bottle-reply">${ico('user-plus')} ${contactLabel(bottle.author)}</button></div>`)},
'bottle-author':()=>connectionDetail(samplePublicBottle.author),
'bottle-photo':()=>sheet('Photo',`<img class="photo-full" style="height:auto" src="${photos[samplePublicBottle.photo]}" alt="Snowy adventure postcard">`),
'bottle-report':()=>sheet('Report this bottle',`<h2>Moss · outdoors shore</h2><label for="dm-reason">Reason</label><div class="select-wrap"><select id="dm-reason"><option>Unsafe content</option><option>Harassment</option><option>Spam</option></select>${ico('chevron-down')}</div><button class="primary spaced" data-a="report">View report</button>`),
'bottle-reply':()=>{const name=samplePublicBottle.author;if(connectionStatus(name)!=='connected')return connectionDetail(name);state.composeSource='person';state.composeRecipient=name+' · pen pal';state.carrier=2;compose();},
rules:()=>rules(),compose:()=>compose(overlay.dataset.fromRoom==='true'),draft:()=>compose(),
'delete-confirm':()=>{state={version:2,page:'home',carrier:2,tab:'Inbox',draft:'',sent:[],saved:false,blocked:false,name:'River',bio:'Little moments. Long stories.',following:false,posts:[],kept:[],hiddenAuthors:[]};save();render();toast('Local data cleared.')}
});

// Safety for the local prototype. No remote moderation, delivery, or review is
// simulated. Mail links open user-reviewed drafts addressed to the real contact.
const supportEmail='doemet@gmail.com';
const reportReasons=[['harassment','Harassment or bullying'],['sexual','Sexual or exploitative content'],['violence','Threats or violence'],['privacy','Privacy or impersonation'],['spam','Spam or scam'],['other','Something else']];
let safetyContext=null,reportBusy=false,activeReport=null,blockReturn='context';
function safetyState(){
 if(!state.safety)state.safety={blocked:[],reports:[],drafts:{},hidden:[]};
 const s=state.safety;
 s.blocked=s.blocked||[];s.reports=s.reports||[];s.drafts=s.drafts||{};s.hidden=s.hidden||[];
 // Migrate old partial hiding controls into one consistent block list.
 for(const name of [...(state.hiddenAuthors||[]),...(state.blocked?['June']:[])]){
  if(!s.blocked.some(p=>p.name===name))s.blocked.push({name,id:personId(name),at:Date.now()});
 }
 state.hiddenAuthors=[];state.blocked=false;
 return s;
}
function personId(name){return 'sample:'+String(name).toLowerCase().replace(/[^a-z0-9]+/g,'-');}
function isBlocked(name){return safetyState().blocked.some(p=>p.id===personId(name));}
function isHiddenContent(id){return safetyState().hidden.includes(String(id));}
function setSafetyContext(type,id,author,title,excerpt='',scope='person'){
 safetyContext={type,id:String(id),author,title,excerpt:String(excerpt).slice(0,300),scope};
}
function canBlockContext(c=safetyContext){return !!c&&c.scope!=='space';}
function safetyTargetName(c){return c.scope==='space'?c.title:c.author;}
function safetyBadge(){return `<div class="safety-emblem">${ico('shield-check')}</div>`;}
function safetyCenter(){
 const s=safetyState();
 sheet('Safety',`<div class="safety-intro">${safetyBadge()}<h1>Your space. Your choice.</h1></div><div class="safety-menu">${[
 ['report-history','flag','Your reports',s.reports.length],['blocked','user-round-minus','Blocked people',s.blocked.length],['community','heart-handshake','Community guidelines',''],['support','mail','Contact support','']
 ].map(([a,i,t,n])=>`<button class="menurow" data-a="${a}"><span class="safety-row-icon">${ico(i)}</span><span class="grow">${t}</span>${n?`<small>${n}</small>`:''}${ico('chevron-right')}</button>`).join('')}</div><p class="safety-footnote">Reporting and blocking are always free.</p>`);
}
function safetyMenu(){
 if(!safetyContext)return safetyCenter();const c=safetyContext;
 const rows=c.scope==='space'?[['report-form','flag','Report a plaza issue'],['community','heart-handshake','Community guidelines'],['support','mail','Contact support']]:[['report-form','flag',c.type==='Profile'?'Report profile':'Report content'],['block-confirm','user-round-minus','Block '+c.author],...(c.type==='Profile'&&connectionStatus(c.author)==='connected'?[['connection-remove','user-round-minus','Remove connection']]:[])];
 showPayment({stage:'safety-options',title:'Options',description:'',art:'',primary:'',secondary:'Cancel'});
 overlay.querySelector('.payment-heading').insertAdjacentHTML('afterend',`<div class="safety-menu" id="dm-safety-menu">${rows.map(([action,icon,label])=>`<button class="menurow" data-a="${action}"><span class="safety-row-icon">${ico(icon)}</span><span class="grow">${esc(label)}</span></button>`).join('')}</div>`);applyLanguage();
}
function reportForm(){
 const c=safetyContext;if(!c)return safetyCenter();
 const d=safetyState().drafts[c.id]||{reason:'',details:'',block:false};
 sheet('Report content',`<div class="safety-target"><h3>${esc(safetyTargetName(c))}</h3>${c.type!=='Profile'&&c.scope!=='space'&&c.title!==safetyTargetName(c)?`<p>${esc(c.title)}</p>`:''}</div><label for="dm-reason">What’s wrong?</label><div class="select-wrap"><select id="dm-reason"><option value="">Choose a reason</option>${reportReasons.map(([v,t])=>`<option value="${v}" ${v===d.reason?'selected':''}>${t}</option>`).join('')}</select>${ico('chevron-down')}</div><label for="dm-report-detail">Anything else? <span class="muted">Optional</span></label><textarea id="dm-report-detail" maxlength="500" placeholder="Only share what helps explain the issue.">${esc(d.details)}</textarea>${canBlockContext(c)?`<label class="safety-check"><input id="dm-report-block" type="checkbox" ${d.block?'checked':''}><span>Also block ${esc(c.author)}</span></label>`:''}<p id="dm-report-error" class="error" role="alert"></p><button class="primary" data-a="report-save">Prepare report</button>`);
}
function captureReportDraft(){
 if(!safetyContext||!root.querySelector('#dm-reason'))return;
 safetyState().drafts[safetyContext.id]={reason:root.querySelector('#dm-reason').value,details:root.querySelector('#dm-report-detail')?.value||'',block:canBlockContext()&&!!root.querySelector('#dm-report-block')?.checked};
 save();
}
async function persistSafety(){
 if(!window.openai?.setWidgetState)throw Error('Local storage unavailable');
 // The standalone host resolves only after its persistent store acknowledges.
 await window.openai.setWidgetState({modelContent:{page:state.page,carrier:carriers[state.carrier].name},privateContent:JSON.parse(JSON.stringify(state))});
}
function localReportId(){return 'DM-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,5).toUpperCase();}
async function saveReport(){
 if(reportBusy||!safetyContext)return;
 captureReportDraft();const s=safetyState(),d=s.drafts[safetyContext.id],err=root.querySelector('#dm-report-error');
 if(!reportReasons.some(([id])=>id===d.reason)){err.textContent='Choose a reason to continue.';root.querySelector('#dm-reason').focus();return}
 if(d.reason==='other'&&!d.details.trim()){err.textContent='Add a few details so we understand the issue.';root.querySelector('#dm-report-detail').focus();return}
 const previous=s.reports.find(r=>r.content.id===safetyContext.id&&r.reason===d.reason&&r.details===d.details.trim());
 if(previous){if(d.block&&canBlockContext()){applyBlock(safetyContext.author);save();}activeReport=previous.id;reportDetail(previous.id);return}
 const report={id:localReportId(),content:{...safetyContext},reason:d.reason,details:d.details.trim(),at:Date.now(),status:'local',emailOpenedAt:null};
 reportBusy=true;const button=root.querySelector('[data-a="report-save"]');
 const controls=[...overlay.querySelectorAll('button,input,select,textarea')].map(el=>[el,el.disabled]);
 controls.forEach(([el])=>{el.disabled=true;});overlay.setAttribute('aria-busy','true');button.textContent='Saving…';
 s.reports.unshift(report);
 try{
  await persistSafety();
  if(d.block&&canBlockContext())applyBlock(safetyContext.author);
  if(safetyContext.scope!=='space'&&!s.hidden.includes(safetyContext.id))s.hidden.push(safetyContext.id);
  delete s.drafts[safetyContext.id];save();activeReport=report.id;
  render();reportDetail(report.id);
 }catch{
  s.reports=s.reports.filter(r=>r.id!==report.id);
  if(err.isConnected)err.textContent='Couldn’t save. Your draft is still here. Try again.';
  if(button.isConnected){button.disabled=false;button.textContent='Try again';}
 }finally{reportBusy=false;overlay.removeAttribute('aria-busy');controls.forEach(([el,wasDisabled])=>{if(el.isConnected)el.disabled=wasDisabled;});}
}
function emailHref(subject,body){return 'mailto:'+supportEmail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);}
function reportMail(report){
 const r=report,c=r.content;
 return emailHref('Doemet safety report · '+r.id,`Hello Doemet Safety,\n\nReport reference: ${r.id}\nContent: ${c.type} / ${c.id}\n${c.scope==='space'?'Platform':'Author'}: ${c.author}\nTitle: ${c.title}\nReason: ${reportReasons.find(x=>x[0]===r.reason)?.[1]||r.reason}\nDetails: ${r.details||'No additional details.'}\n\nContext: ${c.excerpt||c.title}\n\nThis report was prepared on my device. Please reply to this email.\n`);
}
function reportInlineBody(r){
 const text=decodeURIComponent(reportMail(r).split('&body=')[1]);
 return `<div class="report-inline-detail"><div class="report-summary"><h3>${esc(reportReasons.find(x=>x[0]===r.reason)?.[1]||r.reason)}</h3>${r.details?`<p data-no-i18n dir="auto">${esc(r.details)}</p>`:''}</div><a class="primary safety-link" target="_blank" rel="noopener noreferrer" href="${esc(reportMail(r))}" data-report-email="${esc(r.id)}">${ico('mail')} ${r.emailOpenedAt?'Open email again':'Email report'}</a><details id="dm-report-mail-help" class="report-mail-help"><summary>Mail app didn’t open?</summary><label for="dm-email-copy" class="sr-only">Report text</label><textarea id="dm-email-copy" class="email-copy" readonly>${esc(text)}</textarea><button class="secondary spaced" data-a="select-email">Select report text</button></details>${isHiddenContent(r.content.id)?'<button class="menurow" data-a="restore-reported"><span>Show content again</span>'+ico('eye')+'</button>':''}</div>`;
}
function reportHistory(expandedId=''){
 const reports=safetyState().reports;
 sheet('Your reports',reports.length?`<div class="safety-menu report-list">${reports.map(r=>`<div class="report-list-entry"><button class="menurow report-row" data-report-id="${esc(r.id)}" aria-expanded="${expandedId===r.id}"><span class="safety-row-icon">${ico('flag')}</span><span class="grow"><b>${esc(safetyTargetName(r.content))}</b><small>${r.emailOpenedAt?'Delivery unconfirmed':'Not sent'}</small></span><span class="report-chevron">${ico('chevron-right')}</span></button>${expandedId===r.id?reportInlineBody(r):''}</div>`).join('')}</div>`:`<div class="safety-empty">${safetyBadge()}<h2>No reports yet</h2></div>`);
}
function reportDetail(id){
 const r=safetyState().reports.find(x=>x.id===id);if(!r)return reportHistory();activeReport=id;reportHistory(id);
}
function emailHelp(){const details=overlay.querySelector('#dm-report-mail-help');if(details){details.open=true;details.scrollIntoView({block:'nearest'});}else reportDetail(activeReport);}
function applyBlock(name){
 const s=safetyState();if(isBlocked(name))return;
 s.blocked.push({id:personId(name),name,at:Date.now()});
 state.connections={...(state.connections||{}),[name]:'none'};
 delete state.connectionNotes?.[name];
 state.followedHosts=(state.followedHosts||(state.following?['June']:[])).filter(n=>n!==name);
 if(name==='June'){state.following=false;state.saved=false;}
 const authorIds=allMoments.filter(m=>m.name===name).map(m=>m.id);
 state.kept=(state.kept||[]).filter(id=>!authorIds.includes(id));
 preserveCancelledLetters(name);
 if((state.composeRecipient||'').split(' · ')[0]===name)state.composeRecipient='';
}
function confirmBlock(){
 if(!safetyContext)return safetyCenter();if(!canBlockContext())return safetyMenu();const name=safetyContext.author;blockReturn='context';
 sheet('Block person',`<div class="safety-intro">${safetyBadge()}<h1>Block ${esc(name)}?</h1><p>Hide their messages, posts, and live broadcasts. Public plaza topics stay open.</p></div><p class="muted spaced">Any local outgoing letters to this person will be cancelled. You can unblock them in Safety.</p><button class="primary spaced" data-a="block-apply">Block ${esc(name)}</button><button class="secondary spaced" data-a="block-cancel">Cancel</button><p class="safety-footnote">Applies to this device.</p>`);
}
function blockedPeople(){
 const list=safetyState().blocked;
 sheet('Blocked people',list.length?`<div class="safety-menu">${list.map(p=>`<div class="blocked-person-row">${personAvatar(p.name,photos[contactPerson(p.name).photo]||'')}<span class="grow">${esc(p.name)}</span><button class="textbtn" data-unblock-person="${esc(p.name)}">Unblock</button></div>`).join('')}</div><p class="safety-footnote">Unblocking does not restore a connection or follow.</p>`:`<div class="safety-empty">${safetyBadge()}<h2>No blocked people</h2></div>`);
}
function unblockConfirm(name){
 safetyContext={type:'Profile',id:personId(name),author:name,title:name};blockReturn='list';
 sheet('Unblock person',`<div class="safety-intro">${safetyBadge()}<h1>Unblock ${esc(name)}?</h1><p>Public posts become visible again. Letters still need a new accepted connection.</p></div><button class="primary spaced" data-a="unblock-apply">Unblock</button><button class="secondary spaced" data-a="block-cancel">Keep blocked</button>`);
}
function supportCenter(){settingsView();const link=overlay.querySelector('#settings-support');link?.scrollIntoView({block:'nearest'});link?.focus({preventScroll:true});}
const communityRules=[{"id": "kind", "title": "Be kind", "body": "No hate, harassment, threats, sexual content, exploitation or scams. Respect privacy."}, {"id": "connect", "title": "Connect first", "body": "Private letters require an accepted request."}, {"id": "control", "title": "Report or block", "body": "Use ··· on content or profiles. Email us for help or an appeal."}];
function communityGuidelines(){
 sheet('Community guidelines',`<div class="community-rule-list">${communityRules.map(rule=>`<section class="community-rule"><h3>${rule.title}</h3><p>${rule.body}</p></section>`).join('')}</div><a class="community-contact" href="${emailHref('Doemet support','Hello Doemet,\n\n')}" target="_blank" rel="noopener noreferrer">${ico('mail')}<span data-no-i18n>${supportEmail}</span></a>`);
}
// Deliberately limited client demonstration, not a production moderation model.
// Normalize common zero-width and full-width bypasses before checking.
function textSafetyIssue(text){
 const normalized=String(text).normalize('NFKC').replace(/[\u200B-\u200D\u2060\uFEFF]/g,'').toLowerCase();
 const checks=[
  [/\b(?:i(?:'ll| will) (?:kill|murder) you|kill yourself|go kill yourself)\b|我要杀了你|去死吧/u,'threats or harassment'],
  [/\b(?:send (?:me )?nudes|child porn|sexual services|buy nudes)\b|儿童色情|裸聊|约炮/u,'sexual or exploitative content'],
  [/\b(?:send (?:me )?(?:your )?(?:password|credit card)|guaranteed crypto profit)\b|发送你的密码|稳赚不赔/u,'a possible scam'],
  [/\b(?:you are|you're) (?:a )?(?:worthless|disgusting)\b|人身攻击测试/u,'harassment']
 ];
 return checks.find(([pattern])=>pattern.test(normalized))?.[1]||null;
}
function checkTextField(selector,errorId){
 const field=root.querySelector(selector);if(!field)return false;
 const issue=textSafetyIssue(field.value);if(!issue){field.removeAttribute('aria-invalid');return false}
 let error=root.querySelector('#'+errorId);
 if(!error){error=document.createElement('p');error.id=errorId;error.className='error';error.setAttribute('role','alert');field.insertAdjacentElement('afterend',error)}
 error.textContent=`Please edit this text. It may contain ${issue}. Your draft is kept.`;
 field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',errorId);field.focus();return true;
}
const priorSafetyActions={...actions};
Object.assign(actions,{
 'restore-reported':()=>{const r=safetyState().reports.find(x=>x.id===activeReport);if(!r)return;state.safety.hidden=state.safety.hidden.filter(id=>id!==r.content.id);save();render();reportDetail(r.id);},
 'speech-safety':()=>{setSafetyContext('Room message','speech:elliot:coffee','Elliot','First snow. Good coffee.');safetyMenu();},
 'safety-center':safetyCenter,safety:safetyMenu,'report-form':reportForm,'report-save':saveReport,'report-history':reportHistory,'report-back':()=>reportDetail(activeReport),'email-help':emailHelp,
 'select-email':()=>{const field=root.querySelector('#dm-email-copy');field.focus();field.select();},
 'moment-safety':()=>{setSafetyContext('Moment','moment:'+selectedMoment.id,selectedMoment.name,selectedMoment.title);safetyMenu();},
 'bottle-report':()=>{setSafetyContext('Bottle',samplePublicBottle.id,samplePublicBottle.author,samplePublicBottle.topic,samplePublicBottle.text);safetyMenu();},
 'profile-safety':()=>{setSafetyContext('Profile',personId(selectedConnection),selectedConnection,selectedConnection+'’s profile');safetyMenu();},
 'block-confirm':confirmBlock,'block-cancel':()=>blockReturn==='list'?blockedPeople():safetyMenu(),
 'block-apply':()=>{if(!canBlockContext())return;const n=safetyContext.author;applyBlock(n);render();toast(n+' blocked on this device.');},
 'unblock-apply':()=>{if(!safetyContext)return;const n=safetyContext.author;state.safety.blocked=state.safety.blocked.filter(p=>p.id!==personId(n));save();render();blockedPeople();toast(n+' unblocked.');},
 blocked:blockedPeople,support:supportCenter,community:communityGuidelines,
 send:()=>{if(checkTextField('#dm-message','dm-error'))return;priorSafetyActions.send();},
 'post-add':()=>{if(checkTextField('#dm-caption','dm-caption-error'))return;priorSafetyActions['post-add']();},
 'post-update':()=>{if(checkTextField('#dm-caption','dm-caption-error'))return;priorSafetyActions['post-update']();},
 'profile-save':()=>{if(checkTextField('#dm-name','dm-name-error')||checkTextField('#dm-bio','dm-bio-error'))return;priorSafetyActions['profile-save']();},
 'host-preview':()=>{if(checkTextField('#dm-room-name','dm-room-error'))return;priorSafetyActions['host-preview']();},
 read:()=>{if(isBlocked('June')||isHiddenContent('letter:june:postcard'))return toast('This letter is hidden.');setSafetyContext('Letter','letter:june:postcard','June','A little sunshine for you.');priorSafetyActions.read();},
 'letter-june':()=>{if(connectionStatus('June')!=='connected')return connectionDetail('June');priorSafetyActions['letter-june']();},
 whisper:()=>{
  if(isBlocked('Elliot'))return toast('Elliot is blocked.');
  if(connectionStatus('Elliot')!=='connected')return connectionDetail('Elliot');
  setSafetyContext('Whisper','letter:elliot:whisper','Elliot','Quiet words. Slowly unfolding.');priorSafetyActions.whisper();
  overlay.insertAdjacentHTML('beforeend',`<button class="menurow spaced" data-a="safety"><span>Report or block</span>${ico('ellipsis')}</button>`);icons();
 },
 discover:()=>{if(isBlocked('Moss')||isHiddenContent('bottle:moss:nature'))return toast('This bottle is hidden.');setSafetyContext('Bottle',samplePublicBottle.id,samplePublicBottle.author,samplePublicBottle.topic,samplePublicBottle.text);priorSafetyActions.discover();},
 settings:()=>sheet('Settings & account',`${[['safety-center','Safety & support'],['privacy','Privacy policy'],['terms','Terms of service'],['about','About Doemet'],['delete','Clear local data']].map(([a,t])=>`<button class="menurow" data-a="${a}"><span>${t}</span>${ico('chevron-right')}</button>`).join('')}`),
 about:()=>sheet('About Doemet',`<h1>Doemet.</h1><p class="muted spaced">Five slower ways to connect.</p><button class="menurow" data-a="support"><span>Contact support</span>${ico('chevron-right')}</button><button class="menurow" data-a="safety-center"><span>Safety</span>${ico('chevron-right')}</button>`),
 privacy:()=>policyReader('privacy'),
 delete:()=>sheet('Clear local data?',`<h1>A fresh page.</h1><p class="muted spaced">Clear local drafts, report records, blocks, connections, saved content and profile changes. Emails already sent are not deleted.</p><button class="primary spaced" data-a="delete-confirm">Clear local data</button><button class="secondary spaced" data-a="close">Keep everything</button>`)
});
root.addEventListener('input',e=>{
 if(e.target.id==='dm-report-detail')captureReportDraft();
 if(e.target.hasAttribute('aria-invalid')){e.target.removeAttribute('aria-invalid');const error=root.querySelector('#'+e.target.getAttribute('aria-describedby'));if(error)error.textContent='';}
});
root.addEventListener('change',e=>{if(['dm-reason','dm-report-block'].includes(e.target.id))captureReportDraft();});
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-report-id],[data-unblock-person],[data-report-email]');if(!b)return;
 if(b.dataset.reportId){const open=b.getAttribute('aria-expanded')==='true';if(open)reportHistory();else reportDetail(b.dataset.reportId);}
 else if(b.dataset.unblockPerson)unblockConfirm(b.dataset.unblockPerson);
 else if(b.dataset.reportEmail){const r=safetyState().reports.find(x=>x.id===b.dataset.reportEmail);if(r){r.emailOpenedAt=Date.now();save();setTimeout(()=>{if(!overlay.hidden)reportDetail(r.id)},0);}}
});

// Product-flow corrections from the full browser walkthrough.
function acceptedPenPals(){
 return [...new Set(['June','Elliot',...Object.keys(state.connections||{})])].filter(n=>connectionStatus(n)==='connected');
}
function rememberPostDraft(){
 const input=root.querySelector('#dm-caption');if(!input)return;
 if(overlay.dataset.postMode==='edit'){
  state.editDrafts=state.editDrafts||{};
  state.editDrafts[overlay.dataset.editPostId]={title:input.value,photo:selectedPhoto};
 }else{state.postDraft=input.value;state.postPhoto=selectedPhoto;}
 save();
}
let pendingPublicBottle=null;
function reviewPublicBottle(){
 const input=root.querySelector('#dm-message'),error=root.querySelector('#dm-error');
 if(!input||!error)return;
 const text=input.value.trim();
 if(!text&&!state.bottlePhotoDrafts?.[root.querySelector('#dm-to').value]){error.textContent='Add a message or a photo.';return}
 if(text.length>carriers[4].max){error.textContent='A bottle holds up to 300 characters. Your draft is kept.';return}
 if(state.sent.some(m=>m.carrier===4)){error.textContent='Your bottle is already queued. Find it in Bottles.';return}
 const topic=root.querySelector('#dm-to').value;
 pendingPublicBottle={text,topic,paper:state.stationeryDrafts?.[draftKey(topic,true)]||'classic',photo:state.bottlePhotoDrafts?.[topic]||null,sticker:state.slowMediaDrafts?.[draftKey(topic,true)]?.sticker||null,fromRoom:overlay.dataset.fromRoom==='true'};
 const model={paper:pendingPublicBottle.paper,text,photo:pendingPublicBottle.photo?photos[pendingPublicBottle.photo]||'':'',carrier:4};
 sheet('Review public bottle',`<div class="paid-letter-heading"><h2>${esc(topic)}</h2><p>Public · signed by ${esc(state.name)}</p></div><div class="received-card-stage">${paidMessageCard(model,false)}</div><p id="dm-bottle-save-error" class="error" role="alert"></p><button class="primary" data-a="bottle-confirm">Publish bottle</button>`);

}
function editPublicBottle(){
 const pending=pendingPublicBottle;if(!pending)return compose();
 state.carrier=4;state.bottleTopic=pending.topic;compose(pending.fromRoom);
 root.querySelector('#dm-to').value=pending.topic;pendingPublicBottle=null;
}
function confirmPublicBottle(){
 const pending=pendingPublicBottle;if(!pending)return;
 pendingPublicBottle=null;
 state.carrier=4;state.bottleTopic=pending.topic;compose(pending.fromRoom);
 root.querySelector('#dm-to').value=pending.topic;
 if(checkTextField('#dm-message','dm-error'))return;
 const before=state.sent.length;fullSend();
 if(state.sent.length>before){
  state.sent[state.sent.length-1].visibility='public';state.sent[state.sent.length-1].author=state.name;save();
  if(pending.fromRoom){roomView(roomIsVideo);toast('Bottle saved.');}
 }
}
function hostSetup(options={}){
 const fixture=options.fixture===true,phase=options.phase||'idle',connecting=phase==='connecting',denied=phase==='denied';
 const d=state.hostDraft||{title:fixture?'Winter walk':'',format:'Video'};
 const preview=fixture&&!denied;
 sheet('Go live',`<div class="live-setup"><div class="host-preview-art ${preview?'has-camera':'host-camera-off'}">${preview?`<img src="${photos[12]}" alt="Broadcast composition">`:mascot(0,112)}</div><div class="live-setup-fields"><label for="dm-room-name">Live title</label><input id="dm-room-name" maxlength="60" placeholder="Share a little of your world…" value="${esc(d.title)}" ${connecting?'readonly':''}><p id="dm-room-error" class="error" role="alert">${denied?'Camera access is off. Allow camera and microphone in Settings.':''}</p></div><div class="live-setup-actions"><button class="primary" ${fixture?`data-design-next="${denied?'live-ready':'live-connecting'}"`:'data-a="host-preview"'} ${connecting?'disabled aria-busy="true"':''}>${connecting?'<span class="inline-spinner" aria-hidden="true"></span><span>Connecting…</span>':denied?'Try again':'Start live'}</button></div></div>`);
 if(connecting){const back=overlay.querySelector('.sheet-header [data-a="close"]');back.removeAttribute('data-a');back.dataset.designNext='live-ready';back.setAttribute('aria-label','Cancel connection');}
}

function rememberHostDraft(){
 const title=root.querySelector('#dm-room-name');
 if(title){state.hostDraft={title:title.value,format:'Video'};save();}
}
function hostPreview(){
 if(checkTextField('#dm-room-name','dm-room-error'))return;
 const title=overlay.querySelector('#dm-room-name');if(!title?.value.trim()){overlay.querySelector('#dm-room-error').textContent='Add a live title.';title?.focus();return;}
 rememberHostDraft();overlay.querySelector('#dm-room-error').textContent='Live is unavailable. Your title is kept.';applyLanguage();
}

const beforeWorkflow={...actions};
Object.assign(actions,{
 send:()=>{if(state.carrier===4){if(!checkTextField('#dm-message','dm-error'))reviewPublicBottle();return}beforeWorkflow.send();},
 'bottle-confirm':confirmPublicBottle,'bottle-edit':editPublicBottle,
 close:()=>{if(root.querySelector('[data-a="bottle-confirm"]'))return editPublicBottle();beforeWorkflow.close();},
 'post-add':()=>{const before=state.posts?.length||0;beforeWorkflow['post-add']();if((state.posts?.length||0)>before){state.postPhoto=null;save();}},
 'post-update':()=>{const id=selectedMoment?.id;beforeWorkflow['post-update']();if(!root.querySelector('#dm-caption')){delete state.editDrafts?.[id];save();}},
 'post-delete-confirm':()=>{const id=selectedMoment?.id;beforeWorkflow['post-delete-confirm']();delete state.editDrafts?.[id];save();},
 'profile-save':()=>{beforeWorkflow['profile-save']();if(!root.querySelector('#dm-name')){state.posts=(state.posts||[]).map(m=>({...m,name:state.name}));save();}},
 host:hostSetup,'host-preview':hostPreview,
 saved:()=>sheet('Saved',`<button class="menurow" data-a="saved-moments"><span>Moments</span>${ico('chevron-right')}</button><button class="menurow" data-a="saved-letters"><span>Letters</span>${ico('chevron-right')}</button>`),
 'saved-moments':()=>{state.page='home';state.feed='Saved';render();save();},
 'saved-letters':()=>{state.page='letters';state.tab='Saved';render();save();}
});
root.addEventListener('input',e=>{if(e.target.id==='dm-room-name')rememberHostDraft();});

// Revealing a sample whisper can be interrupted and resumed without losing words.
const whisperWords='Some days the smallest moments leave the warmest memories. I hope today is gentle with you.'.split(' ');
const openWhisper=actions.whisper;
actions.whisper=()=>{
 openWhisper();const paper=root.querySelector('#dm-whisper'),button=root.querySelector('[data-a="reveal"]');if(!paper||!button)return;
 const n=Math.max(1,Math.min(whisperWords.length,state.whisperWords||1));
 paper.textContent=whisperWords.slice(0,n).join(' ');
 button.disabled=n===whisperWords.length;
 button.textContent=button.disabled?'Fully revealed':n>1?'Continue unfolding':'Watch it unfold';
};
actions.reveal=()=>{
 clearInterval(timer);let n=Math.max(1,state.whisperWords||1);
 const button=root.querySelector('[data-a="reveal"]');if(!button)return;
 button.disabled=true;button.textContent='Unfolding…';
 timer=setInterval(()=>{
  n=Math.min(n+1,whisperWords.length);state.whisperWords=n;save();
  const paper=root.querySelector('#dm-whisper');if(paper)paper.textContent=whisperWords.slice(0,n).join(' ');
  if(n===whisperWords.length){clearInterval(timer);button.textContent='Fully revealed';}
 },500);
};

function requireText(selector,errorId,message){
 const field=root.querySelector(selector);if(!field||field.value.trim())return false;
 let error=root.querySelector('#'+errorId);
 if(!error){error=document.createElement('p');error.id=errorId;error.className='error';error.setAttribute('role','alert');field.insertAdjacentElement('afterend',error);}
 error.textContent=message;field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',errorId);field.focus();return true;
}
for(const [action,selector,id,message] of [
 ['post-add','#dm-caption','dm-caption-error','Add a few words for your moment.'],
 ['post-update','#dm-caption','dm-caption-error','Add a few words for your moment.'],
 ['profile-save','#dm-name','dm-name-error','Add a display name.'],
 ['host-preview','#dm-room-name','dm-room-error','Give your live broadcast a title first.']
]){const next=actions[action];actions[action]=()=>{if(!requireText(selector,id,message))next();};}

// A private draft belongs to one recipient. Public notes have separate topic drafts.
const bottleTopics=['Books & quiet evenings','Art & small wonders','Nature & wandering'];
function messageDrafts(){
 if(!state.messageDrafts){
  state.messageDrafts={};
  if(state.draft?.trim())state.recoveredDraft=state.draft;
  state.draft='';
 }
 return state.messageDrafts;
}
function draftKey(target,publicNote=state.carrier===4){return (publicNote?'topic:':'person:')+target.split(' · ')[0];}
function rememberMessageDraft(){
 const input=root.querySelector('#dm-message'),key=overlay.dataset.messageKey;
 if(!input||!key)return;
 const drafts=messageDrafts(),previous=drafts[key];
 const hasPhoto=state.carrier===4?!!state.bottlePhotoDrafts?.[overlay.dataset.messageTarget]:!!state.slowMediaDrafts?.[key]?.photo;
 const hasSticker=!!state.slowMediaDrafts?.[key]?.sticker;
 const changed=input.value.length||hasPhoto||hasSticker?previous?.text!==input.value||previous?.target!==overlay.dataset.messageTarget||previous?.carrier!==state.carrier||previous?.hasPhoto!==hasPhoto||previous?.hasSticker!==hasSticker:!!previous;
 if(changed){if(input.value.length||hasPhoto||hasSticker)drafts[key]={text:input.value,target:overlay.dataset.messageTarget,carrier:state.carrier,hasPhoto,hasSticker,updatedAt:Date.now()};else delete drafts[key];}
 state.draft=input.value;return changed;
}
function draftList(){
 const entries=Object.entries(messageDrafts()).sort((a,b)=>b[1].updatedAt-a[1].updatedAt);
 sheet('Drafts',`${entries.map(([key,d])=>`<div class="draft-row"><button class="draft-open" data-open-draft="${esc(key)}">${mascot(d.carrier,44)}<span><b>${key.startsWith('topic:')?'Public · ':''}${esc(d.target.split(' · ')[0])}</b><small>${esc(d.text||(d.hasPhoto?'Photo attached':'Emoji attached'))}</small></span>${ico('chevron-right')}</button><button class="iconbtn" data-remove-draft="${esc(key)}" aria-label="Delete draft for ${esc(d.target)}">${ico('trash-2')}</button></div>`).join('')}${state.recoveredDraft?'<div class="draft-row"><button class="draft-open" data-a="recovered-draft"><span><b>Unassigned draft</b></span>'+ico('chevron-right')+'</button><button class="iconbtn" data-remove-draft="recovered" aria-label="Delete unassigned draft">'+ico('trash-2')+'</button></div>':''}${state.postDraft?.trim()?'<button class="menurow" data-a="publish"><span>Your moment draft</span>'+ico('chevron-right')+'</button>':''}${state.hostDraft?.title?.trim()?'<button class="menurow" data-a="host"><span>Your live setup</span>'+ico('chevron-right')+'</button>':''}${!entries.length&&!state.recoveredDraft&&!state.postDraft?.trim()&&!state.hostDraft?.title?.trim()?`<div class="safety-empty">${mascot(2,112)}<h2>No drafts yet</h2><button class="primary spaced" data-a="new-letter">Write a letter</button></div>`:''}`);
}
function openDraft(key){
 const d=messageDrafts()[key];if(!d)return draftList();
 if(!key.startsWith('topic:')&&connectionStatus(d.target.split(' · ')[0])!=='connected'){
  const row=[...overlay.querySelectorAll('[data-open-draft]')].find(b=>b.dataset.openDraft===key)?.closest('.draft-row');if(!row)return;
  const existing=row.querySelector('.inactive-draft-detail');if(existing){existing.remove();row.querySelector('[data-open-draft]').setAttribute('aria-expanded','false');return;}
  const photo=state.slowMediaDrafts?.[key]?.photo;
  row.insertAdjacentHTML('beforeend',`<div class="inactive-draft-detail"><span class="pill">Connection inactive</span>${photo&&photos[photo]?`<img src="${photos[photo]}" alt="Your draft photo">`:''}${d.text?`<p dir="auto" data-no-i18n>${esc(d.text)}</p>`:''}</div>`);row.querySelector('[data-open-draft]').setAttribute('aria-expanded','true');applyLanguage();return;
 }
 state.carrier=d.carrier;state.composeSource='chooser';
 if(key.startsWith('topic:'))state.bottleTopic=d.target;else state.composeRecipient=d.target;
 compose();
}
let deletingDraft='';
function confirmDraftDelete(key){
 const d=key==='recovered'?{target:'Unassigned draft'}:messageDrafts()[key];if(!d)return;
 deletingDraft=key;
 sheet('Delete draft?',`<h2>${esc(d.target.split(' · ')[0])}</h2><p class="muted spaced">These unsent words will be removed from this device.</p><button class="primary spaced" data-a="draft-delete-confirm">Delete draft</button><button class="secondary spaced" data-a="close">Keep draft</button>`);
}
function recoveredDraftView(){
 sheet('Unassigned draft',`<p class="muted spaced">Choose who these saved words belong to before continuing.</p><div class="paper spaced"><p class="draft-recovered">${esc(state.recoveredDraft||'')}</p></div><label for="dm-recover-to">Recipient</label><div class="select-wrap"><select id="dm-recover-to"><option value="">Choose a pen pal</option>${acceptedPenPals().map(n=>`<option>${esc(n)}</option>`).join('')}</select>${ico('chevron-down')}</div><p id="dm-recover-error" class="error" role="alert"></p><button class="primary spaced" data-a="recover-draft">Continue writing</button>`);
}
const beforeDrafts={...actions};
Object.assign(actions,{
 draft:draftList,
 'new-letter':()=>{state.composeSource='chooser';state.composeRecipient='';if(state.carrier===4)state.carrier=2;compose();},
 'recovered-draft':recoveredDraftView,
 'recover-draft':()=>{
  const name=root.querySelector('#dm-recover-to').value,key=draftKey(name,false),err=root.querySelector('#dm-recover-error');
  if(!name){err.textContent='Choose a recipient first.';return;}
  if(messageDrafts()[key]){err.textContent='There is already a draft for this person. Your saved words are kept separately.';return;}
  messageDrafts()[key]={text:state.recoveredDraft,target:name+' · pen pal',carrier:2,updatedAt:Date.now()};
  delete state.recoveredDraft;save();openDraft(key);
 },
 'draft-delete-confirm':()=>{if(deletingDraft==='recovered')delete state.recoveredDraft;else{const d=messageDrafts()[deletingDraft];if(d?.carrier===4&&state.bottlePhotoDrafts)delete state.bottlePhotoDrafts[d.target];if(state.slowMediaDrafts)delete state.slowMediaDrafts[deletingDraft];delete messageDrafts()[deletingDraft];}deletingDraft='';save();draftList();},
 send:()=>{
  const key=overlay.dataset.messageKey,before=state.sent.length;
  beforeDrafts.send();
  if(state.sent.length>before){delete messageDrafts()[key];save();resetViewHistory();}
 },
 'bottle-confirm':()=>{
  const key=pendingPublicBottle?draftKey(pendingPublicBottle.topic,true):'',before=state.sent.length;
  beforeDrafts['bottle-confirm']();
  if(state.sent.length>before){delete messageDrafts()[key];save();resetViewHistory();}
 }
});
for(const name of ['connection-write','letter-june','photo-reply','room-hello']){
 const original=actions[name];actions[name]=()=>{state.composeSource='person';original();};
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.openDraft)openDraft(b.dataset.openDraft);
 if(b.dataset.removeDraft)confirmDraftDelete(b.dataset.removeDraft);
});
root.addEventListener('change',e=>{
 if(e.target.id!=='dm-to')return;
 rememberMessageDraft();
 if(state.carrier===4)state.bottleTopic=e.target.value;else state.composeRecipient=e.target.value;
 const fromRoom=overlay.dataset.fromRoom==='true';save();compose(fromRoom);
});

// One platform-owned public plaza. Legacy topic IDs remain readable for local data.
const legacyVoiceTopics=[
 {id:'campfire',messages:[['June','A little quiet, together.'],['Elliot','First snow. Good coffee.'],['Luna','What made you smile today?']]},
 {id:'night-owls',messages:[['Luna','Still awake, watching the moon.'],['Sofia','One more chapter before bed.'],['June','A song for the late hours.']]},
 {id:'quiet-cafe',messages:[['Elliot','Coffee and a slow morning.'],['June','The little things are enough.'],['Luna','Saving a seat by the window.']]}
];
const plazaStickers=[{id:'hello',name:'Hello',emoji:'👋'},{id:'night',name:'Night night',emoji:'🌙'},{id:'love',name:'With love',emoji:'❤️'},{id:'hug',name:'A little hug',emoji:'🤗'},{id:'cheers',name:'Cheers',emoji:'✨'}];
function emojiMarkup(id){const e=voiceSticker(id);return e?`<span class="app-emoji" role="img" aria-label="${esc(e.name)}">${e.emoji}</span>`:'';}
const basicEmoji=[['😀','Grinning face'],['😊','Smiling face'],['😂','Laughing'],['🥹','Touched'],['😍','Heart eyes'],['😘','Kiss'],['😎','Cool'],['🤗','Hug'],['🥰','Love'],['😌','Relaxed'],['🤔','Thinking'],['🥺','Pleading'],['😢','Sad'],['😭','Crying'],['😮','Surprised'],['😅','Nervous laugh'],['😴','Sleepy'],['😋','Yummy'],['😇','Angel'],['🙃','Upside down'],['🥳','Celebrate'],['👍','Thumbs up'],['❤️','Heart'],['✨','Sparkles']];
function insertBasicEmoji(input,emoji,error){if(!input)return false;const start=input.selectionStart??input.value.length,end=input.selectionEnd??start,max=input.maxLength;if(max>=0&&input.value.length-(end-start)+emoji.length>max){if(error)error.textContent='Your message is at its character limit.';return false}input.setRangeText(emoji,start,end,'end');input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();return true}
const worldPlaza={id:'world',name:'World plaza'};
let selectedVoiceMessage=null,voiceSending=false,stickerTrayOpen=false,voicePanelOpen=false;
function availableVoiceRooms(){return [worldPlaza];}
function currentVoiceRoom(){return worldPlaza;}
function voiceDraft(){return state.voiceDrafts?.world||'';}
function voiceSticker(id){return plazaStickers.find(s=>s.id===id);}
function voiceLabel(m){return [m.text,voiceSticker(m.sticker)?.emoji,m.audioId?'Voice note '+Math.ceil(m.duration)+' seconds':''].filter(Boolean).join(' / ');}
function voiceMessages(){
 const samples=legacyVoiceTopics.flatMap(r=>r.messages.map(([author,text],i)=>({id:'voice:'+r.id+':sample:'+i,author,text,mine:false})));
 const posts=Object.values(state.voicePosts||{}).flat().sort((a,b)=>(a.at||0)-(b.at||0));
 return [...samples,...posts].filter(m=>m.mine||(!isBlocked(m.author)&&!isHiddenContent(m.id)));
}
function voiceWave(){return '<span class="voice-wave" aria-hidden="true">'+[8,16,12,22,14,20,10,17,8].map(h=>`<i style="--bar:${h}px"></i>`).join('')+'</span>';}
function voiceAudioMarkup(id,duration){return `<button class="voice-audio" data-audio-id="${esc(id)}" aria-label="Play voice message, ${Math.ceil(duration)} seconds" aria-pressed="false">${ico('play')}${voiceWave()}<span>${Math.ceil(duration)}s</span></button>`;}
function voiceBubble(m,i){
 const author=m.mine?state.name:m.author,sticker=voiceSticker(m.sticker);
 return `<div class="voice-bubble ${m.mine?'own':''} ${sticker?'has-sticker':''}" style="--voice-delay:${-(8+(i%3)*16/3+Math.floor(i/3)*16)}s;--voice-duration:48s"><button class="voice-avatar" data-voice-person="${esc(author)}" data-voice-own="${!!m.mine}" aria-label="View ${esc(author)} profile">${contactAvatar(m.mine?state.name:m.author,m.mine?state.avatarId:contactPerson(m.author).photo)}</button><div class="voice-bubble-content"><small>${esc(author)}</small><button class="voice-message-link" data-voice-message="${esc(m.id)}" aria-label="Open message: ${esc(voiceLabel(m))}">${m.audioId?ico('volume-2'):''}${sticker?emojiMarkup(sticker.id):''}${m.text?`<b>${esc(m.text)}</b>`:m.audioId?`<b>Voice note · ${Math.ceil(m.duration)}s</b>`:!sticker?'<b>A little hello.</b>':''}</button></div></div>`;
}
function renderVoiceMessages(freshId=''){
 const region=root.querySelector('#dm-voice-flow');if(!region)return;
 const list=voiceMessages().slice(-9);
 if(freshId){const i=list.findIndex(m=>m.id===freshId);if(i>=0)list.unshift(...list.splice(i,1));}
 region.dataset.paused=String(!!state.voiceFlowPaused);region.style.setProperty('--voice-travel',root.clientWidth+'px');
 region.innerHTML=list.length?[0,1,2].map(lane=>`<div class="voice-lane">${list.map((m,i)=>i%3===lane?voiceBubble(m,i):'').join('')}</div>`).join(''):'<div class="voice-flow-empty">Be the first to say hello.</div>';
 icons();
}
function voicePlaza(){
 // Recover the active old draft without deleting other drafts.
 if(!state.voiceDrafts?.world&&state.voiceRoomId!=='world'&&state.voiceDrafts?.[state.voiceRoomId]){
  state.voiceDrafts.world=state.voiceDrafts[state.voiceRoomId];delete state.voiceDrafts[state.voiceRoomId];save();
 }
 const oldEmoji=voiceSticker(state.voiceStickerDraft)?.emoji;
 if(oldEmoji&&(voiceDraft().length+oldEmoji.length)<=120){state.voiceDrafts={...(state.voiceDrafts||{}),world:voiceDraft()+oldEmoji};delete state.voiceStickerDraft;save();}
 state.voiceRoomId='world';roomIsVideo=false;roomHost=null;stickerTrayOpen=false;voicePanelOpen=false;
 sheet('World plaza',`<div class="room-immersive voice-plaza" data-room-kind="public-plaza"><img class="scene" src="${fireArt}" alt="Friends gathered around an illustrated campfire"><div class="voice-flow" id="dm-voice-flow" aria-label="Public plaza messages"></div><div class="voice-compose"><div id="dm-sticker-tray" class="sticker-tray" hidden></div><div id="dm-voice-panel" class="voice-record-panel" hidden></div><div id="dm-voice-attachment"></div><label for="dm-voice-message">Public &middot; ${esc(state.name)} </label><div class="voice-compose-row"><button class="voice-stickers" data-a="voice-stickers" aria-label="Open emoji" aria-expanded="false" aria-controls="dm-sticker-tray">${ico('smile')}</button><div class="voice-input-wrap"><input id="dm-voice-message" type="text" maxlength="120" autocomplete="off" placeholder="Say something..." value="${esc(voiceDraft())}"><button class="voice-record-toggle" data-a="voice-record" aria-label="Record a voice message" aria-expanded="false" aria-controls="dm-voice-panel">${ico('mic')}</button></div><button class="voice-send" data-a="voice-send" aria-label="Send to world plaza">${ico('arrow-up')}</button></div><p id="dm-voice-error" class="error" role="alert"></p><span id="dm-voice-feedback" class="sr-only" aria-live="polite"></span></div></div>`);
 setHeaderReport('voice-history','Plaza messages','history');
 const header=overlay.querySelector('.sheet-header');header.querySelector('h2').insertAdjacentHTML('afterend',`<button class="iconbtn plaza-motion" data-a="voice-motion" aria-label="${state.voiceFlowPaused?'Resume messages':'Pause messages'}" aria-pressed="${!!state.voiceFlowPaused}">${ico(state.voiceFlowPaused?'play':'pause')}</button>`);renderVoiceMessages();renderVoiceAttachments();
}
roomView=function(video=false){if(video)return videoRoomView();voicePlaza();};
function voiceInfo(){voiceHistory();}

function renderStickerTray(){
 const tray=root.querySelector('#dm-sticker-tray');if(!tray)return;tray.hidden=!stickerTrayOpen;
 tray.innerHTML=`<div class="sticker-options emoji-grid" role="group" aria-label="Emoji">${basicEmoji.map(([emoji,label],i)=>`<button data-basic-emoji="${i}" aria-label="${esc(label)}">${emoji}</button>`).join('')}</div>`;
 const b=root.querySelector('.voice-stickers');b.setAttribute('aria-expanded',String(stickerTrayOpen));icons();
}
function renderVoiceAttachments(){
 const box=root.querySelector('#dm-voice-attachment');if(!box)return;
 const s=voiceSticker(state.voiceStickerDraft),audio=state.voiceAudioDraft;
 box.innerHTML=(s?`<div class="voice-attachment">${emojiMarkup(s.id)}<span>${s.name}</span><button class="iconbtn" data-a="voice-sticker-clear" aria-label="Remove emoji">${ico('x')}</button></div>`:'')+(audio?`<div class="voice-attachment">${voiceAudioMarkup(audio.id,audio.duration)}<button class="iconbtn" data-a="voice-audio-clear" aria-label="Remove voice recording">${ico('x')}</button></div>`:'');icons();
}
function voiceHistory(){
 const drafts=Object.entries(state.voiceDrafts||{}).filter(([k,t])=>k!=='world'&&t.trim());
 sheet('Plaza messages',`${drafts.length?'<h3 class="spaced">Earlier drafts</h3>'+drafts.map(([k,t])=>`<button class="menurow" data-voice-draft="${esc(k)}"><span class="grow">${esc(t.slice(0,40))}</span>${ico('pen-line')}</button>`).join(''):''}<div class="voice-message-list">${voiceMessages().slice().reverse().map(m=>`<div class="plaza-message-row">${personAvatar(m.mine?state.name:m.author,photos[m.mine?state.avatarId:contactPerson(m.author).photo]||'',!!m.mine)}<button data-voice-message="${esc(m.id)}"><span><small data-no-i18n>${esc(m.mine?state.name:m.author)}</small><p data-no-i18n dir="auto">${esc(voiceLabel(m))}</p></span>${ico('chevron-right')}</button></div>`).join('')||'<div class="safety-empty">No messages yet.</div>'}</div>`);
}
function voiceMessageView(id){
 const m=voiceMessages().find(x=>x.id===id);if(!m)return voiceHistory();selectedVoiceMessage=id;
 if(!m.mine)setSafetyContext('Plaza message',m.id,m.author,'World plaza',voiceLabel(m));
 const s=voiceSticker(m.sticker);
 sheet('A shared moment',`<div class="voice-message-detail"><div class="detail-meta"><button class="voice-avatar" data-voice-person="${esc(m.mine?state.name:m.author)}" data-voice-own="${!!m.mine}" aria-label="View ${esc(m.mine?state.name:m.author)} profile">${contactAvatar(m.mine?state.name:m.author,m.mine?state.avatarId:contactPerson(m.author).photo)}</button><div class="grow"><h3>${esc(m.mine?state.name:m.author)}</h3><p class="small muted">World plaza &middot; Public</p></div></div>${s?'<div class="voice-sticker-detail">'+emojiMarkup(s.id)+'<span>'+s.name+'</span></div>':''}${m.audioId?voiceAudioMarkup(m.audioId,m.duration):''}${m.text?'<p>'+esc(m.text)+'</p>':''}</div>${m.mine?'<button class="secondary spaced" data-a="voice-delete">'+ico('trash-2')+' Delete my message</button>':'<button class="primary spaced" data-a="voice-connect">'+ico('user-plus')+' '+contactLabel(m.author)+'</button><button class="iconbtn" data-a="safety" aria-label="Report message or block author">'+ico('ellipsis')+'</button>'}`);
}
async function sendVoiceMessage(){
 if(voiceSending)return;
 const input=root.querySelector('#dm-voice-message'),error=root.querySelector('#dm-voice-error');if(!input)return;
 if(voiceCapture||voiceRecordingRetry){error.textContent='Finish saving or cancel your recording first.';return;}
 const text=input.value.trim(),sticker=voiceSticker(state.voiceStickerDraft)?.id,audio=state.voiceAudioDraft;
 if(!text&&!sticker&&!audio){error.textContent='Add a message, emoji or voice note.';input.focus();return;}
 if(text.length>120){error.textContent='Keep your message within 120 characters.';return;}
 if(checkTextField('#dm-voice-message','dm-voice-error'))return;
 stopVoicePlayback();
 const previous=state.voicePosts?.world||[],draft=input.value;
 const m={id:'voice:world:local:'+Date.now()+':'+Math.random().toString(36).slice(2,6),author:state.name,text,mine:true,at:Date.now(),...(sticker?{sticker}:{}),...(audio?{audioId:audio.id,duration:audio.duration}:{})};
 state.voicePosts={...(state.voicePosts||{}),world:[...previous,m]};state.voiceDrafts={...(state.voiceDrafts||{}),world:''};delete state.voiceStickerDraft;delete state.voiceAudioDraft;
 const controls=[...overlay.querySelectorAll('button,input')].map(el=>[el,el.disabled]);voiceSending=true;overlay.setAttribute('aria-busy','true');controls.forEach(([el])=>el.disabled=true);
 try{
  if(!window.openai?.setWidgetState)throw Error('Local storage unavailable');
  await window.openai.setWidgetState({privateContent:state,modelContent:{page:state.page,carrier:state.carrier}});
  input.value='';error.textContent='';stickerTrayOpen=false;voicePanelOpen=false;renderStickerTray();renderVoicePanel();renderVoiceAttachments();renderVoiceMessages(m.id);
  root.querySelector('#dm-voice-feedback').textContent='Saved.';toast('Saved.');
 }catch{
  state.voicePosts.world=previous;state.voiceDrafts.world=draft;state.voiceStickerDraft=sticker;state.voiceAudioDraft=audio;error.textContent='Could not save. Your draft is kept. Try again.';
 }finally{voiceSending=false;overlay.removeAttribute('aria-busy');controls.forEach(([el,disabled])=>{if(el.isConnected)el.disabled=disabled;});}
}
Object.assign(actions,{
 room:voicePlaza,'voice-info':voiceInfo,'voice-history':voiceHistory,'voice-send':sendVoiceMessage,
 'voice-motion':()=>{state.voiceFlowPaused=!state.voiceFlowPaused;save();voiceInfo();},
 'voice-stickers':()=>{if(voiceCapture)return;stickerTrayOpen=!stickerTrayOpen;voicePanelOpen=false;renderVoicePanel();renderStickerTray();},
 'voice-stickers-close':()=>{stickerTrayOpen=false;renderStickerTray();},
 'voice-sticker-clear':()=>{delete state.voiceStickerDraft;save();renderVoiceAttachments();},
 'voice-connect':()=>{const m=voiceMessages().find(x=>x.id===selectedVoiceMessage);if(m)connectionDetail(m.author);},
 'voice-delete':()=>sheet('Delete message?',`<h2>Remove your message?</h2><p class="muted spaced">This removes it from the local plaza, including any voice recording.</p><button class="primary spaced" data-a="voice-delete-confirm">Delete message</button><button class="secondary spaced" data-a="close">Keep message</button><p class="error" id="dm-voice-delete-error" role="alert"></p>`),
 'voice-delete-confirm':async()=>{
  if(voiceSending)return;const m=voiceMessages().find(x=>x.id===selectedVoiceMessage&&x.mine);if(!m)return;
  const before=state.voicePosts;state.voicePosts=Object.fromEntries(Object.entries(before).map(([k,list])=>[k,list.filter(x=>x.id!==m.id)]));voiceSending=true;
  const controls=[...overlay.querySelectorAll('button')].map(el=>[el,el.disabled]);controls.forEach(([el])=>el.disabled=true);overlay.setAttribute('aria-busy','true');
  try{await window.openai.setWidgetState({privateContent:state});if(m.audioId)await voiceBlob('delete',m.audioId);render();voicePlaza();toast('Message deleted.');}
  catch{state.voicePosts=before;save();const e=root.querySelector('#dm-voice-delete-error');if(e)e.textContent='Could not delete. Your message is kept. Try again.';}
  finally{voiceSending=false;overlay.removeAttribute('aria-busy');controls.forEach(([el,disabled])=>{if(el.isConnected)el.disabled=disabled;});}
 }
});
root.addEventListener('input',e=>{if(e.target.id==='dm-voice-message'){state.voiceDrafts={...(state.voiceDrafts||{}),world:e.target.value};root.querySelector('#dm-voice-error').textContent='';save();}});
root.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.id==='dm-voice-message'){e.preventDefault();sendVoiceMessage();}});
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||voiceSending)return;
 if(b.dataset.basicEmoji!==undefined){const emoji=basicEmoji[Number(b.dataset.basicEmoji)]?.[0],input=root.querySelector('#dm-voice-message'),error=root.querySelector('#dm-voice-error');if(emoji&&insertBasicEmoji(input,emoji,error)){stickerTrayOpen=false;renderStickerTray();}return;}
 if(b.dataset.voiceMessage)voiceMessageView(b.dataset.voiceMessage);
 if(b.dataset.voicePerson){if(b.dataset.voiceOwn==='true')ownPublicProfile();else connectionDetail(b.dataset.voicePerson);}
 if(b.dataset.voiceDraft){const k=b.dataset.voiceDraft;const previous=voiceDraft();state.voiceDrafts.world=state.voiceDrafts[k];if(previous)state.voiceDrafts[k]=previous;else delete state.voiceDrafts[k];save();voicePlaza();}
 if(b.dataset.audioId)playVoiceAudio(b.dataset.audioId);
});

root.addEventListener('click',e=>{if(stickerTrayOpen&&!e.target.closest('#dm-sticker-tray,[data-a="voice-stickers"]')){stickerTrayOpen=false;renderStickerTray()}const panel=root.querySelector('#dm-slow-emoji');if(panel&&!panel.hidden&&!e.target.closest('#dm-slow-emoji,[data-a="slow-emoji-toggle"]')){panel.hidden=true;root.querySelector('[data-a="slow-emoji-toggle"]')?.setAttribute('aria-expanded','false')}});

// Browser recording is local only. Permission is requested exclusively by Record.
let voiceCapture=null,voiceCaptureToken=0,voiceAudioPlayer=null,voiceAudioUrl=null,voiceAudioPlayingId=null,voiceAudioError='',voicePlayToken=0,voiceRecordingRetry=null;
function voiceBlob(op,id,blob){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('doemet-voice-local-v1',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('audio');
  request.onerror=()=>reject(request.error);request.onblocked=()=>reject(Error('Audio storage is busy'));
  request.onsuccess=()=>{const db=request.result,tx=db.transaction('audio',op==='get'?'readonly':'readwrite'),store=tx.objectStore('audio');let result;
   const q=op==='put'?store.put(blob,id):op==='delete'?store.delete(id):op==='clear'?store.clear():store.get(id);
   q.onsuccess=()=>result=q.result;tx.oncomplete=()=>{db.close();resolve(result);};tx.onerror=()=>{db.close();reject(tx.error);};tx.onabort=()=>{db.close();reject(tx.error||Error('Storage interrupted'));};
  };
 });
}
function renderVoicePanel(){
 const panel=root.querySelector('#dm-voice-panel');if(!panel)return;panel.hidden=!voicePanelOpen;
 const c=voiceCapture,recording=c?.recorder?.state==='recording',waiting=!!c&&!recording;
 panel.innerHTML=`<div class="voice-record-heading"><span>${recording?'Recording':c?.saving?'Saving recording...':waiting?'Opening microphone...':'Voice note'}</span><small id="dm-record-clock">${recording?Math.floor((performance.now()-c.started)/1000)+' / 30s':'Up to 30s'}</small></div>${voiceAudioError?'<p class="voice-record-error" role="alert">'+esc(voiceAudioError)+'</p>':''}<div class="voice-record-actions"><button class="voice-record-main ${recording?'is-recording':''}" data-a="${recording?'voice-record-stop':voiceRecordingRetry?'voice-record-retry':'voice-record-start'}" ${waiting?'disabled':''}>${ico(recording?'square':'mic')} ${recording?'Stop recording':voiceRecordingRetry?'Retry saving':voiceAudioError?'Try again':'Record'}</button><button class="voice-record-cancel" data-a="voice-record-cancel">Cancel</button></div><p class="voice-record-note">Listen before sending.</p>`;
 root.querySelector('[data-a="voice-record"]')?.setAttribute('aria-expanded',String(voicePanelOpen));icons();
}
function stopVoicePlayback(){
 voicePlayToken++;
 if(voiceAudioPlayer){voiceAudioPlayer.pause();voiceAudioPlayer.src='';voiceAudioPlayer=null;}
 if(voiceAudioUrl){URL.revokeObjectURL(voiceAudioUrl);voiceAudioUrl=null;}
 voiceAudioPlayingId=null;root.querySelectorAll('[data-audio-id]').forEach(b=>{b.setAttribute('aria-pressed','false');b.classList.remove('playing');const icon=b.querySelector('svg');if(icon)icon.outerHTML=ico('play');});icons();
}
async function playVoiceAudio(id){
 if(voiceAudioPlayingId===id){stopVoicePlayback();return;}
 stopVoicePlayback();
 const token=voicePlayToken;
 try{
  const blob=await voiceBlob('get',id);if(token!==voicePlayToken)return;if(!blob)throw Error('Recording unavailable');
  voiceAudioUrl=URL.createObjectURL(blob);voiceAudioPlayer=new Audio(voiceAudioUrl);voiceAudioPlayingId=id;
  voiceAudioPlayer.onended=stopVoicePlayback;voiceAudioPlayer.onerror=()=>{stopVoicePlayback();toast('Could not play this recording. Try again.');};
  await voiceAudioPlayer.play();if(token!==voicePlayToken)return;
  root.querySelectorAll('[data-audio-id]').forEach(b=>{if(b.dataset.audioId===id){b.classList.add('playing');b.setAttribute('aria-pressed','true');b.querySelector('svg').outerHTML=ico('pause');}});icons();
 }catch{if(token===voicePlayToken){stopVoicePlayback();toast('Recording unavailable in this browser.');}}
}
function cancelVoiceCapture(){
 voiceCaptureToken++;const c=voiceCapture;voiceCapture=null;
 if(c){c.discard=true;clearInterval(c.timer);if(c.recorder?.state==='recording')c.recorder.stop();c.stream?.getTracks().forEach(t=>t.stop());}
 if(voiceRecordingRetry){const id=voiceRecordingRetry.id;voiceRecordingRetry=null;voiceBlob('delete',id).catch(()=>{});}
}
function leaveVoiceComposer(){cancelVoiceCapture();stopVoicePlayback();}
async function saveVoiceRecording(){
 const draft=voiceRecordingRetry;if(!draft)return;
 const token=voiceCaptureToken,old=state.voiceAudioDraft,c={saving:true};voiceCapture=c;voiceAudioError='';renderVoicePanel();
 try{
  await voiceBlob('put',draft.id,draft.blob);
  if(c.discard||token!==voiceCaptureToken){await voiceBlob('delete',draft.id);return;}
  state.voiceAudioDraft={id:draft.id,duration:draft.duration};await persistSafety();
  if(c.discard||token!==voiceCaptureToken){state.voiceAudioDraft=old;save();await voiceBlob('delete',draft.id);return;}
  voiceRecordingRetry=null;if(old)await voiceBlob('delete',old.id);voicePanelOpen=false;renderVoiceAttachments();toast('Voice note ready. Listen, then send.');
 }catch{state.voiceAudioDraft=old;voiceAudioError='Could not save. Your recording is kept here. Retry or cancel.';}
 finally{if(voiceCapture===c)voiceCapture=null;renderVoicePanel();}
}
async function startVoiceCapture(){
 if(voiceCapture||voiceSending)return;
 voiceAudioError='';stopVoicePlayback();
 const policy=document.permissionsPolicy||document.featurePolicy;
 if(policy&&!policy.allowsFeature('microphone')){voiceAudioError='Microphone access is blocked here. Open in your browser to record, or send text.';renderVoicePanel();return;}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){voiceAudioError='Recording is unavailable here. Try another browser or send text.';renderVoicePanel();return;}
 const token=++voiceCaptureToken;voiceCapture={pending:true};renderVoicePanel();
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(token!==voiceCaptureToken){stream.getTracks().forEach(t=>t.stop());return;}
  const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(m=>MediaRecorder.isTypeSupported(m));
  let recorder;
  try{recorder=new MediaRecorder(stream,{...(mime?{mimeType:mime}:{}),audioBitsPerSecond:24000});}
  catch(e){stream.getTracks().forEach(t=>t.stop());throw e;}
  const c={stream,recorder,chunks:[],started:performance.now(),discard:false};voiceCapture=c;
  recorder.ondataavailable=e=>{if(e.data.size)c.chunks.push(e.data);};
  recorder.onerror=()=>{cancelVoiceCapture();voiceAudioError='Recording stopped unexpectedly. Please try again.';renderVoicePanel();};
  recorder.onstop=async()=>{
   clearInterval(c.timer);stream.getTracks().forEach(t=>t.stop());if(voiceCapture===c)voiceCapture=null;
   if(c.discard)return;
   const duration=Math.min(30,(performance.now()-c.started)/1000),blob=new Blob(c.chunks,{type:recorder.mimeType||'audio/webm'});
   if(duration<1||!blob.size){voiceAudioError='Record for at least one second.';renderVoicePanel();return;}
   const id='voice-audio:'+Date.now()+':'+Math.random().toString(36).slice(2,7);
   voiceRecordingRetry={id,blob,duration};await saveVoiceRecording();
  };
  recorder.start(250);renderVoicePanel();
  c.timer=setInterval(()=>{const elapsed=(performance.now()-c.started)/1000,clock=root.querySelector('#dm-record-clock');if(clock)clock.textContent=Math.floor(elapsed)+' / 30s';if(elapsed>=30&&recorder.state==='recording')recorder.stop();},250);
 }catch(e){if(token!==voiceCaptureToken)return;voiceCapture=null;voiceAudioError=e.name==='NotAllowedError'?'Microphone access is off. Allow it in your browser site settings, then try again.':e.name==='NotFoundError'?'No microphone found. Connect one, or send text and stickers.':'Microphone unavailable. Check your browser permissions and try again.';renderVoicePanel();}
}
Object.assign(actions,{
 'voice-record':()=>{if(voiceCapture)return;voicePanelOpen=!voicePanelOpen;stickerTrayOpen=false;voiceAudioError='';renderStickerTray();renderVoicePanel();},
 'voice-record-start':startVoiceCapture,
 'voice-record-retry':saveVoiceRecording,
 'voice-record-stop':()=>{const c=voiceCapture;if(c?.recorder?.state==='recording'){c.recorder.stop();c.stream.getTracks().forEach(t=>t.stop());}},
 'voice-record-cancel':()=>{cancelVoiceCapture();voicePanelOpen=false;voiceAudioError='';renderVoicePanel();},
 'voice-audio-clear':async()=>{const a=state.voiceAudioDraft;if(!a)return;stopVoicePlayback();try{await voiceBlob('delete',a.id);delete state.voiceAudioDraft;save();renderVoiceAttachments();}catch{toast('Could not remove recording. Please try again.');}}
});
const deleteDemoWithoutAudio=actions['delete-confirm'];
actions['delete-confirm']=async()=>{try{leaveVoiceComposer();await voiceBlob('clear');deleteDemoWithoutAudio();}catch{toast('Could not clear recordings. Please try again.');}};
window.addEventListener('pagehide',leaveVoiceComposer);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelVoiceCapture();stopVoicePlayback();renderVoicePanel();}});

// Contextual reporting always occupies the top-right navigation slot.
function setHeaderReport(action,label='Report or block',icon='ellipsis'){
 const header=overlay.querySelector('.sheet-header');if(!header)return;
 const button=document.createElement('button');button.className='iconbtn sheet-report';
 button.dataset.a=action;button.dataset.icon=icon;button.setAttribute('aria-label',label);button.innerHTML=ico(icon);
 header.lastElementChild.replaceWith(button);
}
function positionReportAction(){
 const button=[...overlay.querySelectorAll('[data-a="profile-safety"],[data-a="moment-safety"],[data-a="bottle-report"],button[data-a="safety"]')].find(b=>!b.closest('.sheet-header'));
 if(!button)return;
 const action=button.dataset.a,label=button.getAttribute('aria-label')||'Report or block';
 button.remove();setHeaderReport(action,label);
}
// Preserve the actual parent view and its scroll position across secondary flows.
let viewHistory=[],pendingView=null,restoringView=false;
function resetViewHistory(){if(!restoringView){viewHistory=[];pendingView=null;}}
function snapshotView(){
 if(overlay.hidden)return null;
 const copy=sourceClone(overlay);copy.querySelector('.sheet-header')?.remove();copy.querySelectorAll('dialog').forEach(d=>d.remove());
 return {title:overlay.dataset.viewTitle,body:copy.innerHTML,scroll:overlay.scrollTop,
  reportAction:overlay.querySelector('.sheet-report')?{action:overlay.querySelector('.sheet-report').dataset.a,label:sourceAttribute(overlay.querySelector('.sheet-report'),'aria-label'),icon:overlay.querySelector('.sheet-report').dataset.icon}:null,
  data:{...overlay.dataset},fields:[...overlay.querySelectorAll('input,select,textarea')].map(e=>({id:e.id,value:e.value,checked:e.checked})),
  profilePost:overlay.querySelector('.profile-view-post')?selectedMoment?.id:null, moment:selectedMoment?.id,connection:selectedConnection,context:safetyContext?{...safetyContext}:null,report:activeReport,
  voiceRoom:state.voiceRoomId,voiceMessage:selectedVoiceMessage,photo:livePhoto,video:roomIsVideo,host:roomHost,recipient:state.composeRecipient,source:state.composeSource};
}
const forwardActions=new Set(['send','bottle-author','bottle-photo','connection-remove','moment-author','request-intro','own-profile','stationery','paper-purchase-info','purchase-unavailable','wallet','diamonds','slow-preview','language','voice-info','voice-rooms','voice-history','voice-connect','voice-delete','rules','settings','sign-out','delete-account','privacy','terms','about','edit','delete','safety-center','support','community','safety','moment-safety','profile-safety','speech-safety','report-form','report-history','email-help','blocked','block-confirm','connection-info','connection-requests','connection-write','room-hello','host','host-preview','read','whisper','discover','publish','post-edit','post-delete','saved','draft','recovered-draft','new-letter','letter-june','photo-reply','home-hello','room','video-room','mic','bottle-report','bottle-reply','journey','preview-arrival']);
root.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;
 if(root.querySelector('#dm-message')&&rememberMessageDraft())save();
 const action=b.dataset.a;
 const forward=forwardActions.has(action)||['profilePerson','voiceMessage','voicePerson','moment','video','connection','sent','openDraft','removeDraft','reportId','unblockPerson'].some(k=>b.dataset[k]!==undefined);
 pendingView=forward&&!restoringView?snapshotView():null;
},true);
// Pointer transitions aid spatial orientation. Keyboard navigation stays immediate.
root.addEventListener('pointerdown',()=>root.dataset.input='pointer',true);
root.addEventListener('keydown',()=>root.dataset.input='keyboard',true);
const basicSheet=sheet;
sheet=function(title,body){
 delete overlay.dataset.profileSetupStep;delete overlay.dataset.reviewedLetterId;delete overlay.dataset.receivedPaper;delete overlay.dataset.receivedKey;delete overlay.dataset.receivedFace;
 if(!restoringView){
  if(pendingView&&pendingView.title!==title){viewHistory.push(pendingView);if(viewHistory.length>16)viewHistory.shift();}
  else if(!pendingView&&viewHistory.at(-1)?.title===title)viewHistory.pop();
 }
 pendingView=null;
 leaveVoiceComposer();
 const enterProfile=title==='Profile'&&(overlay.hidden||overlay.dataset.viewTitle!==title);
 basicSheet(title,body);overlay.dataset.viewTitle=title;
 overlay.classList.toggle('profile-enter',enterProfile&&!restoringView);
 const back=root.querySelector('.sheet-header [data-a="close"]');back?.setAttribute('aria-label','Back');
 const heading=root.querySelector('#dm-sheet-title');heading?.setAttribute('tabindex','-1');
 heading?.focus({preventScroll:true});
};
function restoreView(v){
 restoringView=true;
 try{
  safetyContext=v.context;selectedConnection=v.connection;activeReport=v.report;
  livePhoto=v.photo;roomIsVideo=v.video;roomHost=v.host;
  if(v.moment!==undefined)selectedMoment=[...(state.posts||[]),...allMoments].find(m=>m.id===v.moment)||selectedMoment;
  const title=v.title;
  if(title==='Welcome'){accountWelcomeView();}
  else if(title==='Say hello'||title==='Public bottle'){
   state.composeRecipient=v.recipient;state.composeSource=v.source;compose(v.data.fromRoom==='true');
  }else if(title==='Live room')renderLiveViewer(v.photo,v.data.liveFixture==='true');
  else if(title==='World plaza'){state.voiceRoomId=v.voiceRoom;voicePlaza();}
  else if(title==='Plaza messages'){state.voiceRoomId=v.voiceRoom;voiceHistory();}
  else if(title==='A shared moment'){state.voiceRoomId=v.voiceRoom;voiceMessageView(v.voiceMessage);}
  else if(title==='A little moment'&&selectedMoment)momentDetail(selectedMoment.id);
  else if(title==='Connect'||title==='Profile')connectionDetail(v.connection,v.profilePost);
  else if(title==='Connections')requestList();
  else if(title==='Privacy policy')policyReader('privacy');
  else if(title==='Terms of service')policyReader('terms');
  else if(title==='Safety options')safetyMenu();
  else if(title==='Report content')reportForm();
  else if(title==='Your reports')reportHistory();
  else if(title==='Your report')reportDetail(v.report);
  else if(title==='Settings & account')settingsView();
  else if(title==='Language')languageView();
  else if(title==='Saved')savedView();
  else if(title==='Drafts')draftList();
  else if(title==='Safety & support')safetyCenter();
  else if(title==='Blocked people')blockedPeople();
  else if(title==='On your shore')actions.discover();
  else if(title.startsWith('A postcard from ')){if(v.data.receivedKey)restoreReceivedPostcard(v.data.receivedKey,v.data.receivedFace);else actions.read();}
  else if(title==='Elliot’s whisper')actions.whisper();
  else if(title==='Go live')hostSetup();
  else{
   sheet(title,v.body);Object.assign(overlay.dataset,v.data);
   if(title==='Letter paper'){
    const selected=overlay.querySelector('.paper-option.is-current')?.dataset.paperPreview;
    initPaperCarousel(selected);
   }
   for(const saved of v.fields){const e=overlay.querySelector('#'+saved.id);if(e){e.value=saved.value;if(e.type==='checkbox')e.checked=saved.checked;}}
  }
  if(title==='Set up your profile'&&v.data.profileSetupStep!==undefined)configureProfileSetupHeader(Number(v.data.profileSetupStep));
  if(v.reportAction){setHeaderReport(v.reportAction.action,v.reportAction.label,v.reportAction.icon||'ellipsis');icons();}
  overlay.scrollTop=v.scroll;
 }finally{restoringView=false;}
}
const exitView=actions.close;
actions.close=()=>{
 if(reportBusy||voiceSending||languageBusy)return;
 leaveVoiceComposer();
 const previous=viewHistory.pop();
 if(previous){restoreView(previous);return;}
 exitView();
};
for(const name of ['block-cancel','post-back','report-back']){
 const original=actions[name];actions[name]=()=>viewHistory.length?actions.close():original();
}
const composeFromRules=actions.compose;
actions.compose=()=>{if(['Say hello','Public bottle'].includes(viewHistory.at(-1)?.title))actions.close();else composeFromRules();};
actions['live-home']=()=>{state.page='camp';render();save();};
root.addEventListener('keydown',e=>{
 if(e.target.closest('dialog[open]'))return;
 if(e.key==='Escape'&&!overlay.hidden&&!reportBusy&&!voiceSending&&!languageBusy){e.preventDefault();actions.close();}
 if(e.key==='Tab'&&!overlay.hidden){
  const items=[...overlay.querySelectorAll('button:not(:disabled),a[href],input:not([type=hidden]),select,textarea')].filter(el=>el.getClientRects().length);
  const first=items[0],last=items.at(-1);
  if(e.shiftKey&&(document.activeElement===first||document.activeElement.id==='dm-sheet-title')){e.preventDefault();last?.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
 }
});

// Local UI localization: state keys, recipient IDs and user-authored text are unchanged.
const arabicUI={"Language": "اللغة", "Settings & account": "الإعدادات والحساب", "Settings": "الإعدادات", "Safety & support": "الأمان والدعم", "Privacy policy": "سياسة الخصوصية", "Terms of service": "شروط الخدمة", "About this prototype": "عن النموذج التجريبي", "Delete demo data": "حذف بيانات العرض", "Demo guest · no real account or login session.": "زائر تجريبي · لا يوجد حساب حقيقي أو جلسة تسجيل دخول.", "App language": "لغة التطبيق", "Applies to the app interface. Posts and messages stay in their original language.": "تُطبّق على واجهة التطبيق. تبقى المنشورات والرسائل بلغتها الأصلية.", "Could not save the language. Your previous language is kept. Try again.": "تعذر حفظ اللغة. تم الاحتفاظ باللغة السابقة. حاول مجددًا.", "Discover": "اكتشف", "Moments": "اللحظات", "For you": "لك", "Saved": "المحفوظات", "Mine": "منشوراتي", "Me": "حسابي", "Live": "بث مباشر", "LIVE · DEMO": "بث مباشر · عرض تجريبي", "LIVE ROOM · DEMO": "غرفة بث · عرض تجريبي", "DEMO": "تجريبي", "LOCAL DEMO": "عرض محلي", "Public moment": "لحظة عامة", "Next post": "المنشور التالي", "My moment": "لحظتي", "Connect": "تواصل", "Pending": "قيد الانتظار", "Write": "اكتب", "A little moment": "لحظة صغيرة", "Share a moment": "شارك لحظة", "Share a photo": "شارك صورة", "A little piece of today": "لحظة من يومك", "A few words": "بضع كلمات", "A little moment worth keeping…": "لحظة صغيرة تستحق الاحتفاظ بها…", "Share in this demo": "مشاركة في العرض", "Edit your moment": "تعديل لحظتك", "Save changes": "حفظ التغييرات", "Delete this moment?": "هل تريد حذف هذه اللحظة؟", "Delete from this demo": "الحذف من العرض", "Keep moment": "الاحتفاظ باللحظة", "Your first moment": "لحظتك الأولى", "No saved moments": "لا توجد لحظات محفوظة", "No moments here": "لا توجد لحظات هنا", "Share a little piece of your day.": "شارك جزءًا صغيرًا من يومك.", "Save a moment to keep it here.": "احفظ لحظة لتجدها هنا.", "Explore moments": "استكشف اللحظات", "Privacy": "الخصوصية", "World plaza": "الساحة العالمية", "Messages for everyone": "رسائل للجميع", "About world plaza": "عن الساحة العالمية", "A little moment, together.": "لحظة صغيرة تجمعنا.", "One public space for everyone. Share words, stickers or a short voice note.": "مساحة عامة للجميع. شارك كلمات أو ملصقات أو رسالة صوتية قصيرة.", "Messages drift by. Tap an avatar to visit a profile, connect, report or block.": "تمر الرسائل أمامك. اضغط على الصورة لزيارة الملف أو التواصل أو الإبلاغ أو الحظر.", "Messages & my posts": "الرسائل ومنشوراتي", "Pause flowing messages": "إيقاف حركة الرسائل", "Resume flowing messages": "استئناف حركة الرسائل", "Plaza messages": "رسائل الساحة", "Public messages · Local demo": "رسائل عامة · عرض محلي", "Earlier drafts": "مسودات سابقة", "Say something...": "اكتب شيئًا...", "Say something…": "اكتب شيئًا…", "Little hellos": "تحيات صغيرة", "Hello": "مرحبًا", "Night night": "تصبح على خير", "With love": "مع الحب", "A little hug": "عناق صغير", "Cheers": "تحياتي", "A shared moment": "لحظة مشتركة", "Delete my message": "حذف رسالتي", "Delete message?": "هل تريد حذف الرسالة؟", "Delete message": "حذف الرسالة", "Keep message": "الاحتفاظ بالرسالة", "Add a message, sticker or voice note.": "أضف رسالة أو ملصقًا أو رسالة صوتية.", "Could not save. Your draft is kept. Try again.": "تعذر الحفظ. تم الاحتفاظ بالمسودة. حاول مجددًا.", "A voice hello": "تحية صوتية", "Up to 30s": "حتى ٣٠ ثانية", "Record": "تسجيل", "Recording": "جارٍ التسجيل", "Stop recording": "إيقاف التسجيل", "Opening microphone...": "جارٍ فتح الميكروفون...", "Saving recording...": "جارٍ حفظ التسجيل...", "Cancel": "إلغاء", "Try again": "حاول مجددًا", "Retry saving": "إعادة محاولة الحفظ", "My profile": "ملفي الشخصي", "Profile": "الملف الشخصي", "Interests": "الاهتمامات", "Live room": "غرفة البث", "Slow hello": "تحية هادئة", "Go live": "ابدأ البث", "Live title": "عنوان البث", "Preview setup": "معاينة الإعداد", "Your live preview": "معاينة البث", "Live service unavailable": "خدمة البث غير متاحة", "Edit setup": "تعديل الإعداد", "Back to Live": "العودة إلى البث", "Letters": "الرسائل", "Connections": "العلاقات", "Inbox": "الوارد", "Travelling": "في الطريق", "New": "جديد", "No letters here yet.": "لا توجد رسائل هنا بعد.", "No letters travelling.": "لا توجد رسائل في الطريق.", "Pigeon": "الحمامة", "Bat": "الخفاش", "Letter": "الرسالة", "Whisper": "الهمسة", "Bottle": "الزجاجة", "Night bat": "خفاش الليل", "Long letter": "رسالة طويلة", "Public bottle": "زجاجة عامة", "Say hello": "أرسل تحية", "Messenger": "وسيلة الإرسال", "Messenger rules": "قواعد الإرسال", "Your message": "رسالتك", "Your pen pal": "صديق المراسلة", "Public topic shelf": "قسم المواضيع العامة", "Send hello": "إرسال التحية", "Review public bottle": "مراجعة الزجاجة العامة", "Meet your messenger": "تعرّف إلى وسيلة الإرسال", "Length": "الطول", "Wait": "مدة الانتظار", "Route": "المسار", "Discovery": "الاكتشاف", "Ready for the journey": "جاهزة للرحلة", "View the journey": "عرض الرحلة", "Your public bottle": "زجاجتك العامة", "Your travelling letter": "رسالتك في الطريق", "Photo · Optional": "الصورة · اختياري", "Add a photo": "إضافة صورة", "Change photo": "تغيير الصورة", "Public with your bottle · one photo": "تظهر للعامة مع الزجاجة · صورة واحدة", "Photo attached": "صورة مرفقة", "Choose a photo": "اختر صورة", "Share a moment of your own": "شارك لحظة من حياتك", "Your photos": "صورك", "On this device": "على هذا الجهاز", "Your photos stay on this device. Nothing is uploaded.": "تبقى صورك على هذا الجهاز. لا يتم رفع شيء.", "Choose one of your own photos first.": "اختر إحدى صورك أولًا.", "Drafts": "المسودات", "Delete draft?": "هل تريد حذف المسودة؟", "Delete draft": "حذف المسودة", "Keep draft": "الاحتفاظ بالمسودة", "Your little introduction": "نبذة عنك", "Display name": "الاسم الظاهر", "A line about you": "نبذة قصيرة عنك", "Save profile": "حفظ الملف", "Safety": "الأمان", "Safety options": "خيارات الأمان", "Report content": "الإبلاغ عن المحتوى", "What’s wrong?": "ما المشكلة؟", "Choose a reason": "اختر سببًا", "Anything else?": "هل هناك شيء آخر؟", "Optional": "اختياري", "Prepare report": "إعداد البلاغ", "Your reports": "بلاغاتك", "Your report": "بلاغك", "Not sent": "لم يُرسل", "Not sent to Doemet": "لم يُرسل إلى Doemet", "Email report": "إرسال البلاغ بالبريد", "Blocked people": "الأشخاص المحظورون", "No blocked people": "لا يوجد أشخاص محظورون", "Block person": "حظر الشخص", "Unblock person": "إلغاء حظر الشخص", "Unblock": "إلغاء الحظر", "Keep blocked": "الإبقاء على الحظر", "Contact support": "التواصل مع الدعم", "Community guidelines": "إرشادات المجتمع", "Harassment or bullying": "مضايقة أو تنمر", "Sexual or exploitative content": "محتوى جنسي أو استغلالي", "Threats or violence": "تهديدات أو عنف", "Privacy or impersonation": "انتهاك الخصوصية أو انتحال الشخصية", "Spam or scam": "رسائل مزعجة أو احتيال", "Something else": "سبب آخر", "Choose a reason to continue.": "اختر سببًا للمتابعة.", "Add a few details so we understand the issue.": "أضف بعض التفاصيل لتوضيح المشكلة.", "LIVE ROOM": "غرفة بث مباشر", "LOCAL DEMO · NO REQUEST IS SENT": "عرض محلي · لم يُرسل طلب", "LOCAL PROTOTYPE STATES": "حالات النموذج المحلي", "SAMPLE INCOMING REQUEST": "طلب وارد تجريبي", "DEMO · NO REAL DELIVERY": "عرض تجريبي · لا يوجد تسليم حقيقي", "Nothing here yet.": "لا يوجد شيء هنا بعد.", "Explore another topic or review Privacy.": "استكشف موضوعًا آخر أو راجع الخصوصية.", "Shared in this demo. Nothing was uploaded.": "تمت المشاركة في العرض. لم يُرفع شيء.", "Moment removed.": "تم حذف اللحظة.", "Add a short caption first.": "أضف وصفًا قصيرًا أولًا.", "Local demo. Posts and recordings stay in this browser; nothing is shared online.": "عرض محلي. تبقى المنشورات والتسجيلات في هذا المتصفح ولا تُشارك عبر الإنترنت.", "Local demo message": "رسالة تجريبية محلية", "Remove your message?": "هل تريد إزالة رسالتك؟", "This removes it from the local plaza, including any voice recording.": "ستُحذف من الساحة المحلية مع أي تسجيل صوتي.", "Message removed from this demo.": "تم حذف الرسالة من هذا العرض.", "Could not delete. Your message is kept. Try again.": "تعذر الحذف. تم الاحتفاظ برسالتك. حاول مجددًا.", "Finish saving or cancel your recording first.": "أكمل حفظ التسجيل أو ألغِه أولًا.", "Keep your message within 120 characters.": "يجب ألا تتجاوز رسالتك ١٢٠ حرفًا.", "Your message is saved in this local demo.": "تم حفظ رسالتك في هذا العرض المحلي.", "Shown in this demo only.": "تظهر في هذا العرض فقط.", "Be the first to say hello.": "كن أول من يرسل تحية.", "Only Record requests your microphone. Saved locally; you can listen before sending.": "يُطلب الميكروفون عند التسجيل فقط. يُحفظ التسجيل محليًا ويمكنك الاستماع إليه قبل الإرسال.", "Microphone access is blocked by this preview. Open the HTML in your browser to record; text and stickers still work here.": "الوصول إلى الميكروفون محظور في هذه المعاينة. افتح الصفحة في المتصفح للتسجيل؛ تبقى النصوص والملصقات متاحة هنا.", "Recording is unavailable in this preview. Open this HTML in a supported browser, or send text and stickers.": "التسجيل غير متاح في هذه المعاينة. افتح الصفحة في متصفح مدعوم أو أرسل نصًا وملصقات.", "Microphone access is off. Allow it in your browser site settings, then try again.": "الوصول إلى الميكروفون متوقف. اسمح به في إعدادات الموقع في متصفحك، ثم حاول مجددًا.", "No microphone found. Connect one, or send text and stickers.": "لم يتم العثور على ميكروفون. وصّل ميكروفونًا أو أرسل نصًا وملصقات.", "Microphone unavailable in this preview. Open the HTML in a supported browser and try again.": "الميكروفون غير متاح في المعاينة. افتح الصفحة في متصفح مدعوم وحاول مجددًا.", "Recording stopped unexpectedly. Please try again.": "توقف التسجيل بشكل غير متوقع. حاول مجددًا.", "That was a little short. Record at least one second.": "التسجيل قصير جدًا. سجّل ثانية واحدة على الأقل.", "Could not save. Your recording is kept here. Retry or cancel.": "تعذر الحفظ. تسجيلك محفوظ هنا. أعد المحاولة أو ألغِ.", "Voice note ready. Listen, then send.": "الرسالة الصوتية جاهزة. استمع إليها ثم أرسلها.", "Could not play this recording. Try again.": "تعذر تشغيل التسجيل. حاول مجددًا.", "Recording unavailable in this browser.": "التسجيل غير متاح في هذا المتصفح.", "Could not remove recording. Please try again.": "تعذرت إزالة التسجيل. حاول مجددًا.", "Could not clear recordings. Please try again.": "تعذر مسح التسجيلات. حاول مجددًا.", "Demo cover · no live stream connected": "غلاف تجريبي · لا يوجد بث متصل", "Share a little of your world…": "شارك لمحة من عالمك…", "Setup preview only. Camera and microphone stay off.": "معاينة للإعداد فقط. تبقى الكاميرا والميكروفون مغلقين.", "Video · Preview": "فيديو · معاينة", "Broadcasting is unavailable in this prototype. No camera, microphone, or live connection is active.": "البث غير متاح في هذا النموذج. لا توجد كاميرا أو ميكروفون أو وصلة بث نشطة.", "Give your live broadcast a title first.": "أضف عنوانًا للبث أولًا.", "A little hello, slowly.": "تحية صغيرة على مهل.", "View journeys": "عرض الرحلات", "Choose a messenger": "اختر وسيلة الإرسال", "Flying to you · 2h 14m": "في الطريق إليك · ساعتان و١٤ دقيقة", "A little sunshine for you.": "قليل من أشعة الشمس لك.", "A whisper is unfolding…": "همسة تتكشف ببطء…", "Nature shelf": "قسم الطبيعة", "A public bottle · signed by Moss": "زجاجة عامة · موقعة باسم Moss", "Start with a little hello…": "ابدأ بتحية صغيرة…", "Letters begin after you both connect. Your draft is kept.": "تبدأ الرسائل بعد موافقتكما على التواصل. مسودتك محفوظة.", "View connections": "عرض العلاقات", "2–12 hours": "من ساعتين إلى ١٢ ساعة", "18:00–06:00": "١٨:٠٠–٠٦:٠٠", "Tomorrow, 09:00": "غدًا، ٠٩:٠٠", "6 hours": "٦ ساعات", "Within 24 hours": "خلال ٢٤ ساعة", "City to city": "من مدينة إلى أخرى", "After-dark route": "مسار ليلي", "Daily post": "البريد اليومي", "Sealed envelope": "ظرف مختوم", "One word at a time": "كلمة تلو الأخرى", "Slow reveal": "ظهور تدريجي", "Topic shelf": "قسم المواضيع", "Browse signed posts": "تصفح المنشورات الموقعة", "Delivery takes 2 hours + 1 hour per 500 km, capped at 12 hours. Choose a city; precise location is never needed.": "يستغرق التسليم ساعتين بالإضافة إلى ساعة لكل ٥٠٠ كم، بحد أقصى ١٢ ساعة. اختر مدينة؛ لا حاجة إلى موقع دقيق.", "Departs at 18:00 in your selected time zone. Two hours of night flight; daytime pauses the journey.": "تنطلق الرحلة الساعة ١٨:٠٠ في المنطقة الزمنية المختارة. تستغرق الرحلة الليلية ساعتين وتتوقف نهارًا.", "Delivered the next day at 09:00 in the recipient’s selected time zone. A sealed letter, opened in one quiet moment.": "تصل في اليوم التالي الساعة ٠٩:٠٠ وفق المنطقة الزمنية للمستلم. رسالة مختومة تُفتح في لحظة هادئة.", "Words appear at equal intervals over 6 hours. Nothing disappears after reading. ": "تظهر الكلمات على فترات متساوية خلال ٦ ساعات ولا تختفي بعد القراءة. العرض التجريبي أسرع.", "Choose a topic shelf. Your signed note appears within 24 hours for readers to browse. Private letters require an accepted connection request. No random or anonymous pairing.": "اختر قسمًا للمواضيع. تظهر رسالتك الموقعة خلال ٢٤ ساعة ليتصفحها القراء. تتطلب الرسائل الخاصة قبول طلب التواصل، دون إقران عشوائي أو مجهول.", "Books & quiet evenings": "الكتب والأمسيات الهادئة", "Art & small wonders": "الفن والعجائب الصغيرة", "Nature & wandering": "الطبيعة والتجوال", "A postcard from June": "بطاقة بريدية من June", "Keep": "حفظ", "Reply": "رد", "On your shore": "على شاطئك", "Signed by Moss": "موقعة باسم Moss", "A public note. Connect before exchanging letters.": "رسالة عامة. تواصلا قبل تبادل الرسائل.", "A hello in flight": "تحية في الطريق", "PIGEON POST": "بريد الحمام", "Sealed with care": "مختومة بعناية", "2h 14m left": "متبقي ساعتان و١٤ دقيقة", "Delivery tracking is unavailable.": "هذه رحلة تجريبية. يتطلب التسليم الفعلي وحساب المسار خدمة على الخادم.", "View arrival": "معاينة الوصول", "Wait by the campfire": "انتظر بجانب النار", "Cancel journey": "إلغاء الرحلة التجريبية", "Journey cancelled.": "أُلغيت الرحلة.", "Elliot’s whisper": "همسة Elliot", "Quiet words. Slowly unfolding.": "كلمات هادئة تتكشف ببطء.", "Fully revealed": "اكتملت الكلمات", "Continue unfolding": "متابعة الكشف", "Watch it unfold": "شاهد الكلمات تظهر", "Unfolding…": "تظهر الكلمات…", "Edit profile": "تعديل الملف", "Edit your profile": "تعديل ملفك", "Name": "الاسم", "Bio": "نبذة", "Profile saved.": "تم حفظ الملف.", "My moments": "لحظاتي", "My posts ↗": "منشوراتي ↗", "Share your first moment": "شارك لحظتك الأولى", "Your moment draft": "مسودة لحظتك", "Your live setup": "إعداد البث", "Unassigned draft": "مسودة غير مخصصة", "A little room for words.": "مساحة صغيرة للكلمات.", "Your unfinished messages will stay here.": "ستبقى رسائلك غير المكتملة هنا.", "Write a hello": "اكتب تحية", "Choose a recipient first.": "اختر مستلمًا أولًا.", "There is already a draft for this person. Your saved words are kept separately.": "توجد مسودة لهذا الشخص بالفعل. تم الاحتفاظ بكلماتك بشكل منفصل.", "How connections work": "كيف يعمل التواصل", "Moments first.": "اللحظات أولًا.", "Browse public posts with visible authors. Next post changes the post only.": "تصفح المنشورات العامة ذات المؤلفين الظاهرين. زر التالي يغيّر المنشور فقط.", "Choose someone, send a connection request, and exchange letters only after both people agree.": "اختر شخصًا وأرسل طلب تواصل. يمكنكما تبادل الرسائل بعد موافقة الطرفين.", "Bottles are signed notes on topic shelves. They do not pair strangers into private chats.": "الزجاجات رسائل موقعة في أقسام المواضيع، ولا تُقرن الغرباء في محادثات خاصة.", "This prototype uses sample content. Real request delivery, consent enforcement and moderation require server integration.": "يستخدم هذا النموذج محتوى تجريبيًا. تتطلب الطلبات الفعلية والموافقة والإشراف خدمة على الخادم.", "Letters open only after you both agree.": "تُفتح الرسائل بعد موافقة الطرفين فقط.", "You can exchange slow letters.": "يمكنكما تبادل الرسائل الهادئة.", "This request is closed.": "هذا الطلب مغلق.", "Unblock this person in Privacy to connect.": "ألغِ حظر هذا الشخص من الخصوصية للتواصل معه.", "Send connection request": "إرسال طلب تواصل", "Request pending": "الطلب قيد الانتظار", "Cancel request": "إلغاء الطلب", "Accept": "قبول", "Decline": "رفض", "Write a letter": "كتابة رسالة", "Incoming · sample": "وارد · تجريبي", "Waiting for acceptance": "بانتظار الموافقة", "Pen pal": "صديق مراسلة", "Back": "رجوع", "Close": "إغلاق", "Save": "حفظ", "Report or block": "إبلاغ أو حظر", "Report message or block author": "الإبلاغ عن الرسالة أو حظر صاحبها", "Your space. Your choice.": "مساحتك. خيارك.", "Reporting and blocking are always free.": "الإبلاغ والحظر مجانيان دائمًا.", "Report profile": "الإبلاغ عن الملف", "Moment": "لحظة", "Plaza message": "رسالة في الساحة", "Only share what helps explain the issue.": "شارك فقط ما يساعد على توضيح المشكلة.", "Saved. Next, send it by email.": "حُفظ على هذا الجهاز. أرسله بعد ذلك بالبريد الإلكتروني.", "Saving…": "جارٍ الحفظ…", "Couldn’t save. Your draft is still here. Try again.": "تعذر الحفظ. مسودتك لا تزال هنا. حاول مجددًا.", "Ready to email": "جاهز للإرسال بالبريد", "Check your email app": "تحقق من تطبيق البريد", "Your report is saved on this device.": "بلاغك محفوظ على هذا الجهاز.", "Opening a draft does not confirm delivery.": "فتح المسودة لا يؤكد وصولها.", "Delivery unconfirmed": "لم يتأكد الوصول", "Open email again": "فتح البريد مجددًا", "Review the draft and tap Send in your email app.": "راجع المسودة واضغط إرسال في تطبيق البريد.", "Mail app didn’t open?": "لم يفتح تطبيق البريد؟", "Show content again": "إظهار المحتوى مجددًا", "Send another way": "الإرسال بطريقة أخرى", "Report text": "نص البلاغ", "Select report text": "تحديد نص البلاغ", "Back to report": "العودة إلى البلاغ", "No reports yet": "لا توجد بلاغات بعد", "You decide who can reach you.": "أنت من يقرر من يمكنه الوصول إليك.", "We’re here to listen.": "نحن هنا للاستماع إليك.", "Questions, reports, or an appeal.": "أسئلة أو بلاغات أو اعتراضات.", "EMAIL DOEMET": "راسل DOEMET", "Write an email": "اكتب رسالة بريد", "Opens your email app. Nothing sends automatically.": "يفتح تطبيق البريد. لا يُرسل شيء تلقائيًا.", "A little more kindness.": "قليل من اللطف.", "Choose your connections": "اختر علاقاتك", "Keep this space safe": "حافظ على أمان هذه المساحة", "Speak up": "تحدث إلينا", "Content review": "مراجعة المحتوى", "About Doemet": "عن Doemet", "Five slower ways to connect.": "خمس طرق للتواصل على مهل.", "Interactive prototype · 375 × 812": "نموذج تفاعلي · ٣٧٥ × ٨١٢", "Sample content and local state.": "محتوى تجريبي وحالة محلية.", "No real delivery, live media, or remote moderation.": "لا يوجد تسليم فعلي أو بث مباشر أو إشراف عن بُعد.", "Privacy · prototype": "الخصوصية · نموذج تجريبي", "Your data here": "بياناتك هنا", "When you email us": "عندما تراسلنا", "Your choices": "خياراتك", "Before public release": "قبل الإطلاق العام", "A kind place to connect": "مكان لطيف للتواصل", "Delete demo data?": "هل تريد حذف بيانات العرض؟", "A fresh page.": "صفحة جديدة.", "Keep everything": "الاحتفاظ بكل شيء", "Demo data cleared.": "تم مسح بيانات العرض.", "Add a display name.": "أضف اسمًا ظاهرًا.", "Choose a messenger ↗": "اختر وسيلة الإرسال ↗", "View journeys ↗": "عرض الرحلات ↗", "Visit the campfire": "زيارة الساحة", "Public, and signed.": "عامة وموقعة.", "Add to public queue": "إضافة إلى القائمة العامة", "Keep editing": "متابعة التحرير", "Local prototype · nothing is published online.": "نموذج محلي · لا يُنشر شيء عبر الإنترنت.", "Add a few words before posting your bottle.": "أضف بضع كلمات قبل نشر الزجاجة.", "A bottle holds up to 300 characters. Your draft is kept.": "تتسع الزجاجة لـ ٣٠٠ حرف. مسودتك محفوظة.", "Your bottle is already travelling. Manage it in Letters first.": "زجاجتك في الطريق بالفعل. يمكنك إدارتها في الرسائل.", "Draft kept": "تم الاحتفاظ بالمسودة", "Back to drafts": "العودة إلى المسودات", "Recipient": "المستلم", "Choose a pen pal": "اختر صديق مراسلة", "Continue writing": "متابعة الكتابة", "No messages yet.": "لا توجد رسائل بعد.", "View message": "عرض الرسالة", "World plaza · Public": "الساحة العالمية · عام", "Open stickers": "فتح الملصقات", "Close stickers": "إغلاق الملصقات", "Record a voice message": "تسجيل رسالة صوتية", "Send to world plaza": "الإرسال إلى الساحة العالمية", "Remove sticker": "إزالة الملصق", "Remove voice recording": "إزالة التسجيل الصوتي", "Report moment": "الإبلاغ عن اللحظة", "Report bottle": "الإبلاغ عن الزجاجة", "Save moment": "حفظ اللحظة", "Unsave moment": "إلغاء حفظ اللحظة", "Delete post": "حذف المنشور", "Edit post": "تعديل المنشور", "Write a message": "كتابة رسالة", "Delete unassigned draft": "حذف المسودة غير المخصصة", "Pause messages": "إيقاف حركة الرسائل", "Resume messages": "استئناف حركة الرسائل", "Add a few words before sending your hello.": "أضف بضع كلمات قبل إرسال التحية.", "Your message is longer than this carrier can hold.": "رسالتك أطول من الحد المسموح لهذه الوسيلة.", "This carrier is already travelling. Cancel its demo journey in Letters to send another.": "وسيلة الإرسال في الطريق بالفعل. ألغِ رحلتها التجريبية في الرسائل لإرسال أخرى.", "Please add a display name.": "يرجى إضافة اسم ظاهر.", "Profile updated in this prototype.": "تم تحديث الملف في هذا النموذج.", "Winter": "الشتاء", "Nature": "الطبيعة", "Photography": "التصوير", "Travel": "السفر", "Music": "الموسيقى", "Books": "الكتب", "Coffee": "القهوة", "SAMPLE PROFILE · SAMPLE REQUEST": "ملف وطلب تجريبيان", "SAMPLE PROFILE · LOCAL DEMO": "ملف تجريبي · عرض محلي", "Sticker · Optional": "ملصق · اختياري", "One photo · stored on this device": "صورة واحدة · محفوظة على هذا الجهاز", "Tap again to remove · you can also use your keyboard emoji": "اضغط مجددًا للإزالة · يمكنك استخدام رموز لوحة المفاتيح أيضًا", "Preview message": "معاينة الرسالة", "Message preview": "معاينة الرسالة", "Preview only · nothing has been sent.": "معاينة فقط · لم يتم إرسال شيء.", "Emoji": "الرموز التعبيرية", "Emoji · Optional": "الرموز التعبيرية · اختياري", "Open emoji": "فتح الرموز التعبيرية", "Close emoji": "إغلاق الرموز التعبيرية", "Remove emoji": "إزالة الرمز التعبيري", "Emoji attached": "تم إرفاق رمز تعبيري", "Tap again to remove · or use your keyboard emoji": "اضغط مجددًا للإزالة أو استخدم رموز لوحة المفاتيح", "Diamonds": "الماس", "Letter paper": "ورق الرسائل", "Classic": "كلاسيكي", "A little more you.": "لمسة تعبّر عنك.", "Choose a paper for your words.": "اختر ورقًا لكلماتك.", "Free": "مجاني", "Theme pack": "مجموعة التصاميم", "Letter paper collection": "مجموعة ورق الرسائل", "Three themes · one-time purchase": "ثلاثة تصاميم · شراء لمرة واحدة", "Purchase details": "تفاصيل الشراء", "Preview only · purchases are unavailable in this prototype.": "معاينة فقط · الشراء غير متاح في هذا النموذج.", "Use classic": "استخدام الورق الكلاسيكي", "Preview in message": "معاينة في الرسالة", "Included for everyone.": "متاح للجميع.", "Preview only. Purchase is not available yet.": "معاينة فقط. الشراء غير متاح بعد.", "Purchases unavailable": "الشراء غير متاح", "Not available yet.": "غير متاح بعد.", "This is a design preview. No payment, diamonds or purchases are processed here.": "هذه معاينة للتصميم. لا تتم معالجة مدفوعات أو مشتريات أو إضافة ماس هنا.", "For Pigeon and Night bat.": "للحمامة وخفاش الليل.", "Balance · 0": "الرصيد · ٠", "Get diamonds": "الحصول على الماس", "Choose a free messenger": "اختر وسيلة إرسال مجانية", "No diamonds are deducted in this preview.": "لا يُخصم أي ماس في هذه المعاينة.", "Purchase unavailable": "الشراء غير متاح", "Restore purchases": "استعادة المشتريات", "Preview only · no purchase or restore will be performed.": "معاينة فقط · لن تتم أي عملية شراء أو استعادة.", "Demo balance · 0": "الرصيد التجريبي · ٠", "Night flight · daytime waiting": "رحلة ليلية · انتظار خلال النهار", "2–12 hours · city to city": "٢–١٢ ساعة · من مدينة إلى أخرى", "10 diamonds per message": "١٠ ماسات لكل رسالة", "Swipe to find your paper.": "اسحب لاختيار ورق الرسائل.", "Previous paper": "الورقة السابقة", "Next paper": "الورقة التالية", "200 diamonds · collection": "٢٠٠ ماسة · المجموعة", "Three themes · unlock once": "ثلاثة تصاميم · فتح لمرة واحدة", "Collection details": "تفاصيل المجموعة", "Preview only · no diamonds are deducted.": "معاينة فقط · لا يُخصم أي ماس.", "Letter paper collection · 200 diamonds once": "مجموعة ورق الرسائل · ٢٠٠ ماسة لمرة واحدة", "For letter paper and selected messengers.": "لورق الرسائل ووسائل الإرسال المختارة.", "One-time unlock · demo": "فتح لمرة واحدة · تجريبي", "Demo balance · 0. Diamond purchases and theme unlocks are not connected.": "الرصيد التجريبي ٠. شراء الماس وفتح التصاميم غير متصلين.", "Wallet": "المحفظة", "Diamonds · demo": "الماس · عرض تجريبي", "Demo balance": "الرصيد التجريبي", "0 diamonds": "٠ ماس", "Demo only · balance and purchases are not connected.": "عرض تجريبي فقط · الرصيد والمشتريات غير متصلين.", "Sign out": "تسجيل الخروج", "Delete account": "حذف الحساب", "Profile photo": "صورة الملف الشخصي", "Free to send": "الإرسال مجاني", "Review · 10 diamonds": "مراجعة · ١٠ ماسات", "Theme pack · 200 diamonds": "حزمة التصاميم · ٢٠٠ ماسة", "Theme pack · 200 diamonds once": "حزمة التصاميم · ٢٠٠ ماسة لمرة واحدة", "View paper": "معاينة الورق", "Demo · no purchase available.": "عرض تجريبي · الشراء غير متاح.", "One-time unlock": "فتح لمرة واحدة", "per message": "لكل رسالة", "Review": "مراجعة", "The basics": "البيانات الأساسية", "Study & work": "الدراسة والعمل", "Interests & outlook": "الاهتمامات والآراء", "Set up your profile": "إعداد ملفك الشخصي", "Your public profile": "ملفك العام", "Self-introduction": "نبذة عنك", "Age": "العمر", "Gender": "النوع الاجتماعي", "Woman": "امرأة", "Man": "رجل", "Nonbinary": "غير ثنائي", "Self-described": "بوصفي الخاص", "Your gender": "وصف النوع الاجتماعي", "Not shown": "غير معروض", "Occupation": "المهنة", "Field of study": "التخصص الدراسي", "Languages": "اللغات", "School": "المؤسسة التعليمية", "Show school on my profile": "عرض المؤسسة التعليمية في ملفي", "About me": "نبذة عني", "In my words": "بكلماتي", "Something I believe": "شيء أؤمن به", "Ask me about": "اسألني عن", "Your display name is required. Other answers are optional and appear on your profile.": "اسم العرض مطلوب. الإجابات الأخرى اختيارية وتظهر في ملفك الشخصي.", "Enter an age from 1 to 120.": "أدخل عمرًا بين 1 و120.", "Connection request": "طلب تواصل", "Introduce yourself": "عرّف بنفسك", "Their introduction": "رسالة التعريف الواردة", "Your introduction": "رسالة التعريف التي أرسلتها", "Say what caught your eye or what you have in common.": "اكتب ما لفت انتباهك أو ما يجمع بينكما.", "Send request": "أرسل الطلب", "Write an introduction first.": "اكتب نبذة تعريفية أولًا.", "Could not save the request. Try again.": "تعذّر حفظ الطلب. حاول مرة أخرى.", "Choose which personal details to share.": "اختر التفاصيل الشخصية التي تود مشاركتها.", "Date of birth": "تاريخ الميلاد", "Your birthday is private. Contact support to correct it.": "تاريخ ميلادك خاص. تواصل مع الدعم لتصحيحه.", "Private. Used for the 18+ check. Confirmed dates can only be changed through support.": "خاص، ويُستخدم للتحقق من بلوغك 18 عامًا. يتطلب تصحيحه بعد التأكيد التواصل مع الدعم.", "Show my age on my profile": "عرض عمري في ملفي", "Enter a valid date of birth.": "أدخل تاريخ ميلاد صحيحًا.", "Could not save your birthday. Try again.": "تعذّر حفظ تاريخ ميلادك. حاول مرة أخرى.", "Profile setup unavailable": "إعداد الملف غير متاح", "Doemet is for adults.": "تطبيق Doemet مخصص للبالغين.", "You must be 18 to set up a profile. Contact support if the date is incorrect.": "يجب أن يكون عمرك 18 عامًا على الأقل لإعداد ملف. تواصل مع الدعم إذا كان التاريخ غير صحيح.", "Classic paper": "ورق كلاسيكي", "once": "لمرة واحدة", "Preview": "معاينة", "Demo only. You haven’t been charged.": "عرض تجريبي فقط. لم يُخصم منك أي مبلغ.", "USD · demo prices only.": "أسعار تجريبية بالدولار الأمريكي.", "Diamonds never expire.": "لا تنتهي صلاحية الماس.", "Draft kept. No diamonds spent.": "مسودتك محفوظة ولم يُخصم أي ماس.", "3 reusable themes": "ثلاثة تصاميم قابلة لإعادة الاستخدام", "Free for recipients": "مجانية للمستلمين", "Send with Pigeon": "الإرسال بالحمامة", "Send with Night bat": "الإرسال بخفاش الليل", "Moonlit post": "بريد تحت ضوء القمر", "Ocean letter": "رسالة المحيط", "Snowy window": "نافذة ثلجية", "What should people call you?": "بأي اسم تود أن يناديك الآخرون؟", "Share what you enjoy in your everyday life.": "اكتب عمّا تستمتع به في حياتك اليومية.", "Describe it in your own words": "صِفه بكلماتك الخاصة", "Your school or university": "اسم مدرستك أو جامعتك", "e.g. Architecture": "مثلًا: الهندسة المعمارية", "e.g. Illustrator": "مثلًا: رسّام", "e.g. English, Arabic": "مثلًا: الإنجليزية والعربية", "e.g. Small acts of kindness matter.": "مثلًا: للفتات اللطيفة الصغيرة أثر كبير.", "e.g. Finding the best bookshops in my city.": "مثلًا: أين تجد أجمل المكتبات في مدينتي.", "Unlock theme pack": "فتح حزمة التصاميم", "All 3 papers, yours to reuse.": "ثلاثة تصاميم تستخدمها متى شئت.", "Charged only when you send.": "يُخصم الماس عند الإرسال فقط.", "Cost": "التكلفة", "Confirm": "تأكيد", "Check balance": "التحقق من الرصيد", "Not enough diamonds": "رصيد الماس غير كافٍ", "Still needed": "الماس المتبقي المطلوب", "Buy diamonds": "شراء الماس", "Demo prices in USD.": "أسعار تجريبية بالدولار الأمريكي.", "Total": "الإجمالي", "Done": "تم", "Balance": "الرصيد", "Prices in USD.": "الأسعار بالدولار الأمريكي.", "No payment was taken. Try again later.": "لم يُخصم أي مبلغ. حاول لاحقًا.", "View paper": "عرض الورق", "Offline": "غير متصل", "BROADCAST OFFLINE": "البث غير متصل", "This broadcast is offline.": "هذا البث غير متصل.", "Guest": "زائر", "You’re browsing as a guest.": "أنت تتصفح بصفة زائر.", "No signed-in account": "لا يوجد حساب مسجّل الدخول", "You can clear data saved on this device in Settings.": "يمكنك مسح البيانات المحفوظة على هذا الجهاز من الإعدادات.", "Clear local data": "مسح البيانات المحلية", "Clear local data?": "هل تريد مسح البيانات المحلية؟", "Incoming": "وارد", "Saved.": "حُفظ على هذا الجهاز.", "Saved on this device": "محفوظ على هذا الجهاز", "Cancel journey": "إلغاء الرحلة", "Messages on this device": "الرسائل على هذا الجهاز", "Only you can see this.": "يمكنك وحدك رؤية هذا.", "Your posts and recordings are saved on this device.": "تُحفظ منشوراتك وتسجيلاتك على هذا الجهاز.", "Text is checked on your device. To send a report to our team, use the email option in Safety.": "يُفحص النص على جهازك. لإرسال بلاغ إلى فريقنا اختر البريد الإلكتروني في قسم السلامة.", "View post": "عرض المنشور", "No connections yet.": "لا توجد علاقات تواصل بعد.", "Delivery tracking is unavailable.": "تتبّع التسليم غير متاح.", "View arrival": "عرض الوصول", "Reminder details": "تفاصيل التذكير", "Notifications are unavailable.": "الإشعارات غير متاحة.", "Review setup": "مراجعة الإعدادات", "Broadcast setup": "إعداد البث", "Broadcasting is unavailable. Your camera and microphone are off.": "البث غير متاح. الكاميرا والميكروفون متوقفان.", "Your camera and microphone are off.": "الكاميرا والميكروفون متوقفان.", "Message removed from this device.": "أُزيلت الرسالة من هذا الجهاز.", "Saved to Travelling on this device.": "حُفظت الرسالة في قسم الرسائل قيد الإرسال على هذا الجهاز.", "Saved to Travelling on this device": "حُفظت الرسالة في قسم الرسائل قيد الإرسال على هذا الجهاز", "Microphone access is blocked here. Open in your browser to record, or send text.": "الوصول إلى الميكروفون محظور هنا. افتح الصفحة في متصفحك للتسجيل، أو أرسل نصًا.", "Recording is unavailable here. Try another browser or send text.": "التسجيل غير متاح هنا. جرّب متصفحًا آخر أو أرسل نصًا.", "Microphone unavailable. Check your browser permissions and try again.": "الميكروفون غير متاح. تحقق من أذونات المتصفح وحاول مجددًا.", "Applies to this device.": "يسري على هذا الجهاز.", "Diamond packs": "باقات الماس", "In common": "اهتمامات مشتركة", "Expired": "منتهي الصلاحية", "This request expired after 7 days.": "انتهت صلاحية هذا الطلب بعد 7 أيام.", "Remove connection": "إزالة الاتصال", "New letters will stop. Unsent drafts stay private. Blocking is separate and also hides public content.": "سيتوقف إرسال الرسائل الجديدة. تبقى المسودات غير المرسلة خاصة. الحظر إجراء منفصل يخفي المحتوى العام أيضًا.", "For adult friendships and pen pals. Add a short introduction and at least one interest. Other details are optional.": "لصداقات البالغين وأصدقاء المراسلة. أضف نبذة قصيرة واهتمامًا واحدًا على الأقل. التفاصيل الأخرى اختيارية.", "Optional details you fill in are public, except your birthday and hidden age or school. Shared interests guide recommendations.": "التفاصيل الاختيارية التي تملؤها عامة، باستثناء تاريخ ميلادك والعمر أو المدرسة المخفيين. توجه الاهتمامات المشتركة التوصيات.", "Gender · optional": "الجنس · اختياري", "School · optional": "المدرسة · اختياري", "Field of study · optional": "مجال الدراسة · اختياري", "Occupation · optional": "المهنة · اختياري", "Languages · optional": "اللغات · اختياري", "Add a short introduction.": "أضف نبذة قصيرة.", "Choose at least one interest.": "اختر اهتمامًا واحدًا على الأقل.", "Shared interests come first, then post topics. With no shared interests, you can browse public posts.": "تأتي الاهتمامات المشتركة أولًا، ثم مواضيع المنشورات. يمكنك تصفح المنشورات العامة حتى دون اهتمامات مشتركة.", "Choose someone and introduce yourself. Requests expire after 7 days. Private letters require mutual acceptance.": "اختر شخصًا وعرّف بنفسك. تنتهي صلاحية الطلبات بعد 7 أيام. تتطلب الرسائل الخاصة قبولًا متبادلًا.", "A declined request cannot be sent again. Blocking and reporting are always free.": "لا يمكن إرسال طلب مرفوض مجددًا. الحظر والإبلاغ مجانيان دائمًا.", "10 diamonds per letter. Charged once after the service accepts it. No reply is guaranteed.": "10 ماسات لكل رسالة. تخصم مرة واحدة بعد قبول الخدمة للرسالة. الرد غير مضمون.", "Moonlit post, Ocean letter and Snowy window. Reuse all 3 with any messenger; sending fees are separate.": "بريد القمر ورسالة المحيط ونافذة الثلج. استخدم الأوراق الثلاث مع أي رسول؛ رسوم الإرسال منفصلة.", "2 night-flight hours": "ساعتان من الطيران الليلي", "2 hours plus 1 hour per 500 km, up to 12 hours. The exact arrival uses both selected cities and is shown before payment. No GPS access.": "ساعتان بالإضافة إلى ساعة لكل 500 كم، بحد أقصى 12 ساعة. يحدد الوصول حسب المدينتين المختارتين ويعرض قبل الدفع. لا نستخدم GPS.", "Two hours of flight between 18:00 and 06:00 in the sender’s selected time zone. Daytime pauses flight. Arrival is shown before payment; a bat is not always faster.": "ساعتان من الطيران بين 18:00 و06:00 حسب المنطقة الزمنية المختارة للمرسل. يتوقف الطيران نهارًا. يعرض الوصول قبل الدفع؛ الخفاش ليس الأسرع دائمًا.", "Arrives tomorrow at 09:00 in the recipient’s selected time zone. The arrival date is fixed when the service accepts the letter.": "تصل غدًا الساعة 09:00 حسب المنطقة الزمنية المختارة للمستلم. يثبت موعد الوصول عند قبول الخدمة للرسالة.", "Text unfolds over 6 hours from delivery. Photos open when all text is revealed. Closing the app does not reset the schedule.": "يظهر النص تدريجيًا خلال 6 ساعات من التسليم. تفتح الصور عند ظهور النص كاملًا. إغلاق التطبيق لا يعيد الجدول من البداية.", "A signed public post on your chosen topic shelf. Published within 24 hours after review, or you receive a delay notice. Replies require an accepted connection.": "منشور عام باسمك في رف الموضوع المختار. ينشر خلال 24 ساعة بعد المراجعة أو يصلك إشعار بالتأخير. الردود تتطلب اتصالًا مقبولًا.", "Unsent drafts stay private. Cancel before delivery to return any sending fee. After delivery, recall cannot erase a copy someone already saved.": "تبقى المسودات غير المرسلة خاصة. الإلغاء قبل التسليم يعيد رسوم الإرسال. بعد التسليم، لا يمكن للسحب محو نسخة حفظها شخص بالفعل.", "You can send a new request 24 hours after cancelling.": "يمكنك إرسال طلب جديد بعد 24 ساعة من الإلغاء.", "characters": "حرف", "Write with": "اكتب باستخدام", "Add an introduction and at least one interest. Optional details are public unless hidden.": "أضف نبذة واهتمامًا واحدًا على الأقل. التفاصيل الاختيارية عامة ما لم تخفها.", "Choose a diamond pack.": "اختر باقة ماسات.", "Awaiting approval": "بانتظار الموافقة", "Your payment is pending. You can leave this page and check again later.": "الدفع معلّق. يمكنك المغادرة والتحقق لاحقًا.", "One purchase is pending. No diamonds have been added.": "توجد عملية شراء معلّقة. لم تضف أي ماسات.", "Purchase unsuccessful": "لم تنجح عملية الشراء", "No payment was taken. Your draft is kept.": "لم يخصم أي مبلغ. مسودتك محفوظة.", "Diamonds added": "تمت إضافة الماسات", "Return to your letter when you are ready.": "عد إلى رسالتك عندما تكون مستعدًا.", "Unlock all 3 papers": "افتح الأوراق الثلاث", "Moonlit post, Ocean letter and Snowy window.": "بريد القمر ورسالة المحيط ونافذة الثلج.", "Your paper choice and message are kept.": "اختيار الورق ورسالتك محفوظان.", "Owned · all 3 themes": "مملوكة · التصاميم الثلاثة", "Free to use": "مجاني للاستخدام", "Review letter": "مراجعة الرسالة", "Pigeon · Tokyo to London": "الحمامة · طوكيو إلى لندن", "Your words and photo are kept.": "كلماتك وصورتك محفوظتان.", "Your letter": "رسالتك", "On the way": "في الطريق", "Your letter is scheduled. Closing the app does not change its arrival.": "تمت جدولة رسالتك. إغلاق التطبيق لا يغيّر موعد وصولها.", "To June · Pigeon": "إلى June · الحمامة", "Cancel delivery": "إلغاء التسليم", "Cancel this letter?": "هل تريد إلغاء هذه الرسالة؟", "Your words return to Drafts. The sending fee returns to your wallet.": "تعود كلماتك إلى المسودات ورسوم الإرسال إلى محفظتك.", "Cancelled": "تم الإلغاء", "10 diamonds returned once. Your words and photo are in Drafts.": "أعيدت 10 ماسات مرة واحدة. كلماتك وصورتك في المسودات.", "Delivery unsuccessful": "لم ينجح التسليم", "10 diamonds returned. Your draft is kept. Review a new arrival before retrying.": "أعيدت 10 ماسات ومسودتك محفوظة. راجع موعد الوصول الجديد قبل إعادة المحاولة.", "Checking delivery": "جارٍ التحقق من التسليم", "The connection was interrupted. We are checking the original request before allowing another send.": "انقطع الاتصال. نتحقق من الطلب الأصلي قبل السماح بإرسال آخر.", "Delivered to June": "تم التسليم إلى June", "A little sunshine from my side of the world.": "قليل من الدفء من جانبي من العالم.", "Recall letter": "سحب الرسالة", "Recall this letter?": "هل تريد سحب هذه الرسالة؟", "Available for 10 minutes after delivery. Saved copies and screenshots cannot be removed. The sending fee is not returned.": "متاح لعشر دقائق بعد التسليم. لا يمكن إزالة النسخ المحفوظة ولقطات الشاشة. لا تعاد رسوم الإرسال.", "Letter recalled": "تم سحب الرسالة", "This letter is no longer available to open.": "لم تعد هذه الرسالة متاحة للفتح.", "Recall window ended": "انتهت مهلة السحب", "This letter was delivered more than 10 minutes ago.": "تم تسليم هذه الرسالة قبل أكثر من عشر دقائق.", "Text selected": "تم تحديد النص", "Use your device’s Copy action to copy the selected words.": "استخدم أمر النسخ في جهازك لنسخ الكلمات المحددة.", "A little room for words": "مساحة صغيرة للكلمات", "Letters from your pen pals will appear here.": "ستظهر رسائل أصدقاء المراسلة هنا.", "Preparing your photo": "جارٍ تجهيز صورتك", "Your message is kept while the photo is prepared.": "رسالتك محفوظة أثناء تجهيز الصورة.", "Photo could not upload": "تعذر رفع الصورة", "Your message and selected photo are kept.": "رسالتك والصورة المختارة محفوظتان.", "Photo ready": "الصورة جاهزة", "Review it before sending.": "راجعها قبل الإرسال.", "Public, and signed": "عامة وباسمك", "By River · Nature & wandering. Anyone browsing this topic can see this post.": "من River · الطبيعة والتجول. يمكن لكل من يتصفح الموضوع رؤية هذا المنشور.", "Your bottle": "زجاجتك", "Under review": "قيد المراجعة", "Your bottle is not public yet. No one has been paired with you.": "زجاجتك ليست عامة بعد. لم تنشأ أي علاقة مع مستخدم آخر.", "Publication delayed": "تأخر النشر", "Your bottle has not been published. Your words and photo are kept.": "لم تنشر زجاجتك. كلماتك وصورتك محفوظتان.", "Published": "تم النشر", "By River · Nature & wandering": "من River · الطبيعة والتجول", "Delete bottle": "حذف الزجاجة", "Delete your public bottle?": "هل تريد حذف زجاجتك العامة؟", "It will disappear from the topic shelf. Copies already saved by others cannot be removed.": "ستختفي من رف الموضوع. لا يمكن إزالة النسخ التي حفظها الآخرون.", "My bottles": "زجاجاتي", "No public bottles yet": "لا توجد زجاجات عامة بعد", "Share a signed thought on a topic you enjoy.": "شارك فكرة باسمك حول موضوع تحبه.", "Say what you have in common.": "تحدث عما يجمعكما.", "Waiting for Luna to accept. Letters stay closed until you both agree.": "بانتظار قبول Luna. تبقى الرسائل مغلقة حتى توافقا معًا.", "Request cancelled": "تم إلغاء الطلب", "You can send a new request after 24 hours. Your introduction is kept.": "يمكنك إرسال طلب جديد بعد 24 ساعة. نبذتك محفوظة.", "Take a little pause": "خذ استراحة قصيرة", "You have reached today’s limit of 10 requests. Your introduction is kept.": "وصلت إلى الحد اليومي البالغ 10 طلبات. نبذتك محفوظة.", "Request not sent": "لم يرسل الطلب", "Your introduction is kept.": "نبذتك محفوظة.", "Report received": "تم استلام البلاغ", "Reference DM-2401 · You can check the status here.": "المرجع DM-2401 · يمكنك التحقق من الحالة هنا.", "We are reviewing the reported content. Your report is private.": "نراجع المحتوى المبلّغ عنه. بلاغك خاص.", "Review complete": "اكتملت المراجعة", "The reported content was removed for violating community guidelines.": "أزيل المحتوى المبلّغ عنه لمخالفته إرشادات المجتمع.", "Report not sent": "لم يرسل البلاغ", "Your report details are kept. You can retry or contact support.": "تفاصيل بلاغك محفوظة. يمكنك إعادة المحاولة أو التواصل مع الدعم.", "Appeal": "استئناف", "Tell us what we missed": "أخبرنا بما فاتنا", "Only include details relevant to this decision.": "أضف فقط التفاصيل المتعلقة بهذا القرار.", "Appeal received": "تم استلام الاستئناف", "You will receive an update when the review is complete.": "ستصلك معلومات جديدة عند اكتمال المراجعة.", "Support": "الدعم", "Contact us about safety, payments or your account.": "تواصل معنا بخصوص السلامة أو المدفوعات أو حسابك.", "Camera and microphone": "الكاميرا والميكروفون", "Used only to share your live video and audio. You control when broadcasting begins.": "يستخدمان لمشاركة الفيديو والصوت المباشرين فقط. أنت تتحكم في بدء البث.", "Camera access is off": "الوصول إلى الكاميرا معطّل", "Allow camera and microphone access in your device settings, then try again.": "اسمح بالكاميرا والميكروفون في إعدادات جهازك، ثم حاول مجددًا.", "Ready when you are": "جاهز عندما تكون مستعدًا", "Your camera check is private until you start.": "فحص الكاميرا خاص حتى تبدأ.", "Connecting": "جارٍ الاتصال", "Preparing your broadcast. You can cancel before going live.": "جارٍ تجهيز بثك. يمكنك الإلغاء قبل البث المباشر.", "Winter walk": "نزهة شتوية", "Hosted by River": "يستضيفه River", "Reconnecting": "جارٍ إعادة الاتصال", "Your connection is weak. We are trying to restore your broadcast.": "اتصالك ضعيف. نحاول استعادة بثك.", "Viewers": "المشاهدون", "Keep your broadcast welcoming.": "اجعل بثك مرحبًا بالجميع.", "Viewer muted": "تم كتم المشاهد", "June can watch but cannot send new comments.": "يمكن لـ June المشاهدة دون إرسال تعليقات جديدة.", "Viewer removed": "تمت إزالة المشاهد", "June cannot rejoin this broadcast.": "لا يمكن لـ June الانضمام مجددًا إلى هذا البث.", "End live": "إنهاء البث", "End this broadcast?": "هل تريد إنهاء هذا البث؟", "Viewers will see that your broadcast has ended.": "سيظهر للمشاهدين أن بثك انتهى.", "Broadcast ended": "انتهى البث", "Thank you for sharing a moment.": "شكرًا لمشاركة هذه اللحظة.", "Sign out of Doemet?": "هل تريد تسجيل الخروج من Doemet؟", "Your account, balance and letters stay with your account.": "يبقى رصيدك ورسائلك محفوظين في حسابك.", "Welcome": "مرحبًا", "A little closer": "أقرب قليلًا", "Sign in to return to your letters.": "سجل الدخول للعودة إلى رسائلك.", "Email sign-in": "الدخول بالبريد الإلكتروني", "Welcome back": "مرحبًا بعودتك", "Enter your email to receive a verification code.": "أدخل بريدك الإلكتروني لتلقي رمز التحقق.", "Check your email": "تحقق من بريدك الإلكتروني", "Enter your code": "أدخل رمزك", "Use the verification code sent to your email.": "استخدم رمز التحقق المرسل إلى بريدك الإلكتروني.", "Sign in": "تسجيل الدخول", "Signing in": "جارٍ تسجيل الدخول", "Waiting for the sign-in provider.": "بانتظار خدمة تسجيل الدخول.", "Sign-in unavailable": "تسجيل الدخول غير متاح", "Your account has not changed. Try again.": "لم يتغير حسابك. حاول مجددًا.", "Account": "الحساب", "Manage your account and privacy.": "أدر حسابك وخصوصيتك.", "Delete your account?": "هل تريد حذف حسابك؟", "Your profile, connections and content will be removed. Your balance and paper access will be lost. Deletion is not blocked by an unused balance.": "ستزال بياناتك واتصالاتك ومحتواك وستفقد رصيدك وأوراقك. وجود رصيد غير مستخدم لا يمنع الحذف.", "Confirm your identity": "تأكيد هويتك", "Verify it is you": "تحقق من هويتك", "Reauthenticate before permanently deleting your account.": "أعد التحقق من هويتك قبل حذف حسابك نهائيًا.", "Deletion requested": "تم طلب الحذف", "Your account is hidden while deletion is processed. Required records may be retained as explained in Privacy.": "يخفى حسابك أثناء معالجة الحذف. قد تحتفظ الخدمة بالسجلات اللازمة كما هو موضح في سياسة الخصوصية.", "Account deleted": "تم حذف الحساب", "Your account is closed": "حسابك مغلق", "You have been signed out.": "تم تسجيل خروجك.", "Deletion not completed": "لم يكتمل الحذف", "Your account has not been deleted. Retry or contact support.": "لم يحذف حسابك. حاول مجددًا أو تواصل مع الدعم.", "Confirm purchase": "تأكيد الشراء", "Check status": "التحقق من الحالة", "Back to wallet": "العودة إلى المحفظة", "Check purchase": "التحقق من الشراء", "Continue": "متابعة", "Unlock · 200 diamonds": "افتح · 200 ماسة", "Use Classic · Free": "استخدم الكلاسيكي · مجانًا", "Use paper": "استخدم الورق", "Choose Classic": "اختر الكلاسيكي", "Use Classic": "استخدم الورق الكلاسيكي", "Review and retry": "راجع وحاول مجددًا", "Confirm · 10 diamonds": "تأكيد · 10 ماسات", "View letter": "عرض الرسالة", "Back to letters": "العودة إلى الرسائل", "Cancel and return · 10 diamonds": "إلغاء وإعادة · 10 ماسات", "Keep travelling": "متابعة الرحلة", "Open draft": "فتح المسودة", "Recall": "سحب", "Keep letter": "الاحتفاظ بالرسالة", "Back to letter": "العودة إلى الرسالة", "Cancel photo": "إلغاء الصورة", "Retry photo": "إعادة محاولة الصورة", "Remove photo": "إزالة الصورة", "Review message": "مراجعة الرسالة", "Publish bottle · Free": "نشر الزجاجة · مجانًا", "Delete public bottle": "حذف الزجاجة العامة", "Keep bottle": "الاحتفاظ بالزجاجة", "Write a bottle": "اكتب رسالة في زجاجة", "Appeal a decision": "استئناف القرار", "Submit appeal": "إرسال الاستئناف", "Start live": "بدء البث", "Manage viewers": "إدارة المشاهدين", "Mute viewer": "كتم المشاهد", "Remove viewer": "إزالة المشاهد", "Back to live": "العودة إلى البث", "Unmute": "إلغاء الكتم", "Keep broadcasting": "متابعة البث", "Set up another live": "إعداد بث آخر", "Verify": "تحقق", "Resend code": "إعادة إرسال الرمز", "Change email": "تغيير البريد الإلكتروني", "Keep account": "الاحتفاظ بالحساب", "Verify and delete": "التحقق والحذف", "Back to welcome": "العودة إلى الترحيب", "After purchase": "بعد الشراء", "Unlimited reuse · sending fees separate": "استخدام متكرر · رسوم الإرسال منفصلة", "No additional charge": "بلا رسوم إضافية", "Return": "إعادة", "Photo preparation": "تجهيز الصورة", "Your words": "كلماتك", "Verification code": "رمز التحقق", "Enter a valid email address.": "أدخل بريدًا إلكترونيًا صالحًا.", "Enter the 6-digit code.": "أدخل الرمز المكون من 6 أرقام.", "Estimated arrival": "الوصول المتوقع", "Your sending city": "مدينة الإرسال", "Your time zone": "منطقتك الزمنية", "Within 24 hours after review": "خلال 24 ساعة بعد المراجعة", "Choose your city to estimate arrival.": "اختر مدينتك لتقدير الوصول.", "Choose a time zone to estimate arrival.": "اختر منطقة زمنية لتقدير الوصول.", "Set delivery preferences before sending.": "اضبط تفضيلات التسليم قبل الإرسال.", "Add a message or a photo.": "أضف رسالة أو صورة.", "Your message is too long for this messenger. Your draft is kept.": "رسالتك طويلة جدًا لهذه الوسيلة. مسودتك محفوظة.", "Saved. No message is sent online.": "محفوظ على هذا الجهاز. لا ترسل أي رسالة عبر الإنترنت.", "Save to queue": "حفظ في قائمة الانتظار", "Nothing has been delivered online.": "لم يسلم أي محتوى عبر الإنترنت.", "Cancel journey?": "هل تريد إلغاء الرحلة؟", "Move these words and photo back to Drafts. No diamonds were charged.": "أعد هذه الكلمات والصورة إلى المسودات. لم تخصم أي ماسات.", "Keep journey": "الاحتفاظ بالرحلة", "A newer draft exists. Keep it or delete it in Drafts before cancelling this journey.": "توجد مسودة أحدث. احتفظ بها أو احذفها من المسودات قبل إلغاء هذه الرحلة.", "Journey cancelled. Your draft is kept.": "ألغيت الرحلة. مسودتك محفوظة.", "Could not cancel. Nothing was removed. Try again.": "تعذر الإلغاء. لم يحذف شيء. حاول مجددًا.", "A little at a time": "قليلًا في كل مرة", "The first words will appear soon.": "ستظهر الكلمات الأولى قريبًا.", "Refresh": "تحديث", "Daily request limit reached. Try again tomorrow.": "وصلت إلى الحد اليومي للطلبات. حاول غدًا.", "Confirm ·": "تأكيد ·", "Unlock ·": "فتح ·", "Cancel and return ·": "إلغاء وإعادة ·", "· $2.99": "· $2.99", "Paper": "الورق", "Camera check": "فحص الكاميرا", "Reading photo on this device": "جارٍ قراءة الصورة على هذا الجهاز", "Hi! I’m … I also enjoy …": "مرحبًا! أنا … وأحب أيضًا …", "Based on your selected cities. Arrival shown before payment.": "حسب المدينتين المختارتين. يظهر موعد الوصول قبل الدفع.", "Flies 18:00–06:00 in your time zone. Pauses by day.": "يطير من 18:00 إلى 06:00 حسب منطقتك الزمنية، ويتوقف نهارًا.", "09:00 in your pen pal’s time zone.": "09:00 حسب المنطقة الزمنية لصديق المراسلة.", "Text reveals gradually. Photos unlock at the end.": "يظهر النص تدريجيًا، وتُفتح الصور عند اكتماله.", "Public and signed. Up to 24 hours after review.": "منشور عام باسمك، خلال 24 ساعة بعد المراجعة.", "View Moss profile": "عرض ملف Moss", "Connect to exchange letters.": "تواصلا أولًا لتبادل الرسائل.", "View photo": "عرض الصورة", "In use": "قيد الاستخدام", "Owned": "مملوكة", "View collection": "عرض المجموعة", "Keep this paper": "احتفظ بهذا الورق", "Received letter": "رسالة واردة", "Received": "تم الاستلام", "From June": "من June", "Read letter": "معاينة الرسالة", "Change paper": "تغيير الورق", "Paper not changed": "لم يتغير الورق", "Papers unavailable": "الأوراق غير متاحة", "Your previous paper and words are kept.": "احتُفظ بالورق السابق ونصك.", "We could not load your purchases. No new charge.": "تعذر تحميل مشترياتك. لم يُخصم أي مبلغ جديد.", "Keep writing": "متابعة الكتابة", "Words unfold over 6 hours. Photos open at the end.": "تظهر الكلمات تدريجيًا خلال 6 ساعات، وتُفتح الصور عند اكتمالها.", "Still unfolding": "ما زالت الكلمات تظهر", "Nature · Public bottle": "الطبيعة · زجاجة عامة", "Returned": "أُعيدت", "Spent": "مُنفقة", "Back to journey": "العودة إلى الرحلة", "Check delivery": "تحقق من التسليم", "Bat · 18:00–06:00": "الخفاش · 18:00–06:00", "Your balance": "رصيدك", "Purchase pending": "عملية الشراء قيد الانتظار", "Preparing photo…": "جارٍ تجهيز الصورة…", "Watching this broadcast": "يشاهد هذا البث", "Profile report": "بلاغ عن الملف الشخصي", "Connecting…": "جارٍ الاتصال…", "Visible to everyone browsing this topic.": "مرئي لكل من يتصفح هذا الموضوع.", "Saved. Nothing is published online.": "محفوظ على هذا الجهاز. لم يُنشر أي شيء عبر الإنترنت.", "Activity": "النشاط", "Top-up": "شحن الرصيد", "Paper theme pack": "حزمة ورق الرسائل", "Message fee": "رسوم الرسالة", "Delivery refund": "استرداد رسوم التوصيل", "No activity yet.": "لا يوجد نشاط بعد.", "No account is signed in on this device.": "لم يتم تسجيل الدخول إلى أي حساب على هذا الجهاز.", "There is no signed-in account to delete. Your local drafts and photos are kept.": "لا يوجد حساب مسجّل لحذفه. ستبقى مسوداتك وصورك المحلية محفوظة.", "Doemet is for adults. You must be 18 to set up a profile.": "تطبيق Doemet للبالغين. يجب أن تبلغ 18 عامًا لإنشاء ملف شخصي.", "Connect with this person before sending a letter.": "تواصل مع هذا الشخص أولًا قبل إرسال رسالة.", "Your draft changed. Return to editing and review it again.": "تغيّرت مسودتك. ارجع إلى التحرير وراجعها مجددًا.", "Add photo": "إضافة صورة", "Hello, you.": "أهلًا بك.", "Your everyday.": "حياتك اليومية.", "A little in common.": "قليل من القواسم المشتركة.", "Photo": "صورة", "Your name": "اسمك", "A little about you": "نبذة عنك", "Books, late walks, little joys…": "كتب، ونزهات مسائية، وأفراح صغيرة…", "Birthday": "تاريخ الميلاد", "Private. 18+ only.": "خاص. للبالغين 18 عامًا فأكثر.", "Private. Contact support to correct it.": "خاص. تواصل مع الدعم لتصحيحه.", "Show age": "إظهار العمر", "Show school": "إظهار المدرسة", "School or university": "المدرسة أو الجامعة", "What you study": "ما تدرسه", "What you do": "ما تعمله", "English, Arabic…": "الإنجليزية، العربية…", "I believe…": "أؤمن بأن…", "A small thought you live by": "فكرة صغيرة تؤمن بها", "Ask me about…": "اسألني عن…", "Your favourite thing to talk about": "موضوعك المفضل للحديث", "Choose 1+": "اختر واحدًا أو أكثر", "Public profile details": "تفاصيل الملف الشخصي العامة", "In your own words": "بكلماتك الخاصة", "In flight": "في الطريق", "Tracking unavailable": "التتبع غير متاح", "Visit world plaza": "زيارة الساحة العالمية", "Video call": "مكالمة فيديو", "Exchange letters first": "تبادلا الرسائل أولًا", "Exchange a letter each": "أرسل كل منكما رسالة", "Video opens after you have both sent a private letter.": "تتاح مكالمة الفيديو بعد أن يرسل كل منكما رسالة خاصة.", "Calls unavailable": "المكالمات غير متاحة", "Try again later. Your camera and microphone are off.": "حاول لاحقًا. الكاميرا والميكروفون متوقفان.", "Ready to say hello?": "هل أنت مستعد للتحية؟", "Camera and microphone are used only for this call.": "تُستخدم الكاميرا والميكروفون لهذه المكالمة فقط.", "Incoming video call": "مكالمة فيديو واردة", "Calling…": "جارٍ الاتصال…", "Cancel call": "إلغاء المكالمة", "Call declined": "رُفضت المكالمة", "You can keep exchanging letters.": "يمكنكما مواصلة تبادل الرسائل.", "Could not connect": "تعذر الاتصال", "Camera or microphone is off": "الكاميرا أو الميكروفون متوقف", "Allow access in your device settings, then try again.": "اسمح بالوصول في إعدادات الجهاز، ثم حاول مجددًا.", "Only me": "أنا فقط", "Public": "عام", "Show age on profile": "إظهار العمر في الملف الشخصي", "Show school on profile": "إظهار المدرسة في الملف الشخصي", "Bottles": "زجاجات", "Public bottles": "زجاجات عامة", "Signed notes. Shared interests.": "رسائل باسم أصحابها واهتمامات مشتركة.", "Payment history": "سجل المعاملات", "Write a comment…": "اكتب تعليقًا…", "Broadcast offline": "البث غير متصل", "About 2h 14m": "نحو ساعتين و١٤ دقيقة", "Camera off": "الكاميرا متوقفة", "Write a comment": "اكتب تعليقًا", "Send comment": "إرسال التعليق", "Like broadcast": "الإعجاب بالبث", "Comment options": "خيارات التعليق", "Delete comment?": "حذف التعليق؟", "Remove your comment from this session.": "إزالة تعليقك من هذه الجلسة.", "Live comment": "تعليق مباشر", "No bottles here yet": "لا توجد زجاجات هنا بعد", "Share a thought of your own.": "شارك فكرة من عندك.", "Arrived": "وصلت", "Say hello to": "قل مرحبًا إلى", "Camera and mic, just for this call.": "الكاميرا والميكروفون لهذه المكالمة فقط.", "Not now": "ليس الآن", "Pending letters stay in Drafts.": "تبقى الرسائل المعلّقة في المسودات.", "Hide their content. Pending letters stay in Drafts.": "إخفاء محتواه مع حفظ الرسائل المعلّقة في المسودات.", "Your connection will not be restored.": "لن تتم استعادة علاقة المراسلة.", "Could not save. Nothing changed. Try again.": "تعذّر الحفظ. لم يتغيّر شيء. حاول مجددًا.", "Saved draft": "مسودة محفوظة", "Connection inactive. Your draft is kept.": "علاقة المراسلة غير نشطة. مسودتك محفوظة.", "A newer draft exists. Finish or delete it first.": "توجد مسودة أحدث. أكملها أو احذفها أولًا.", "Delete saved draft": "حذف المسودة المحفوظة", "Person blocked.": "تم حظر الشخص.", "Moment deleted.": "تم حذف المنشور.", "Listen before sending.": "استمع قبل الإرسال.", "Reading photo…": "جارٍ قراءة الصورة…", "Bottle saved.": "تم حفظ الزجاجة.", "Saved.": "تم الحفظ.", "Profile updated.": "تم تحديث الملف الشخصي.", "Theme": "تصميم", "Message deleted.": "تم حذف الرسالة.", "You’re not signed in.": "لم تسجّل الدخول.", "Your report is saved.": "تم حفظ بلاغك.", "Saved categories": "فئات المحفوظات", "Unsave letter": "إلغاء حفظ الرسالة", "Could not update. Try again.": "تعذّر التحديث. حاول مجددًا.", "Add a friend first": "أضف صديقًا أولًا", "Add this person as a friend before writing.": "أضف هذا الشخص كصديق قبل الكتابة.", "6-digit code": "رمز من 6 أرقام", "Cancelled. Draft kept.": "تم الإلغاء وحُفظت المسودة.", "Could not cancel. Try again.": "تعذّر الإلغاء. حاول مجددًا.", "Purchases unavailable. No payment was taken.": "الشراء غير متاح. لم يتم خصم أي مبلغ.", "Unblocked.": "تم إلغاء الحظر.", "Delivery unsuccessful. 10 diamonds returned.": "تعذّر التسليم. تمت إعادة ١٠ ألماسات.", "Unlock 3 papers": "فتح ٣ أوراق", "3 papers": "٣ أوراق", "Shared interests come first. Connect before exchanging letters.": "الاهتمامات المشتركة أولاً. تواصلا قبل تبادل الرسائل.", "2–12 hours, based on your selected city.": "من ساعتين إلى ١٢ ساعة حسب المدينة المختارة.", "Two hours of night flight. Daytime pauses delivery.": "ساعتان من الطيران الليلي. يتوقف التسليم نهارًا.", "Tomorrow at 9 AM in your pen pal’s time zone.": "غدًا الساعة ٩ صباحًا بتوقيت صديق المراسلة.", "A signed public note, published after review.": "رسالة عامة موقّعة تُنشر بعد المراجعة.", "Add a live title.": "أضف عنوانًا للبث.", "Live service unavailable. Your title is kept.": "خدمة البث غير متاحة. تم حفظ العنوان.", "Publish bottle": "نشر الزجاجة", "Camera and microphone are off.": "الكاميرا والميكروفون مغلقان.", "Options": "الخيارات", "Send via email.": "إرسال عبر البريد الإلكتروني.", "Send in your email app.": "أرسل من تطبيق البريد الإلكتروني.", "Post": "نشر", "No connections yet": "لا توجد اتصالات بعد", "Video call locked": "مكالمة الفيديو مقفلة", "Connect first": "تواصلا أولاً", "Video unlocks after 5 letters each.": "تُفتح مكالمة الفيديو بعد ٥ رسائل من كل طرف.", "Exchange 5 letters each": "تبادلا ٥ رسائل لكل طرف", "Sign out?": "هل تريد تسجيل الخروج؟", "Could not sign out": "تعذّر تسجيل الخروج", "Delete account?": "هل تريد حذف الحساب؟", "Your profile, letters and balance will be deleted.": "سيتم حذف ملفك ورسائلك ورصيدك.", "Account service unavailable": "خدمة الحساب غير متاحة", "Deleting…": "جارٍ الحذف…", "Signing in…": "جارٍ تسجيل الدخول…", "Content removed": "تمت إزالة المحتوى", "Try tomorrow": "حاول غدًا", "Request expired": "انتهت صلاحية الطلب", "Recall period ended": "انتهت مهلة الاسترجاع", "No drafts yet": "لا توجد مسودات بعد", "Connection inactive": "اتصال غير نشط", "Your draft photo": "صورة مسودتك", "Be kind": "كن لطيفاً", "No hate, harassment, threats, sexual content, exploitation or scams. Respect privacy.": "لا كراهية أو مضايقة أو تهديد أو محتوى جنسي أو استغلال أو احتيال. احترم الخصوصية.", "Private letters require an accepted request.": "تتطلب الرسائل الخاصة قبول طلب التواصل.", "Use ··· on content or profiles. Email us for help or an appeal.": "استخدم ··· في المحتوى أو الملفات الشخصية. راسلنا للمساعدة أو الاعتراض.", "Camera access is off. Allow camera and microphone in Settings.": "الوصول إلى الكاميرا متوقف. اسمح بالكاميرا والميكروفون في الإعدادات.", "Continue with Apple": "المتابعة باستخدام Apple", "Continue with email": "المتابعة بالبريد الإلكتروني", "Pen pals": "أصدقاء المراسلة", "Requests": "الطلبات الواردة", "Sent": "المرسلة", "No requests yet": "لا توجد طلبات بعد", "No sent requests": "لا توجد طلبات مرسلة", "No pen pals yet": "لا يوجد أصدقاء مراسلة بعد", "Choose your delivery details first.": "اختر تفاصيل التسليم أولاً.", "Connect before sending a letter.": "أضف هذا الشخص قبل إرسال رسالة.", "Too long for this messenger. Your draft is kept.": "النص أطول من الحد المسموح. مسودتك محفوظة.", "Your bottle is already queued. Find it in Bottles.": "زجاجتك في الانتظار بالفعل. تجدها في قسم الزجاجات.", "Topic": "الموضوع", "Start with a hello…": "ابدأ بتحية…", "Your city": "مدينتك", "At least 1": "واحد على الأقل", "Your world.": "عالمك.", "Account deletion unavailable": "حذف الحساب غير متاح", "Your profile, letters and unused diamonds will be deleted.": "سيتم حذف ملفك ورسائلك والماس غير المستخدم.", "Live is unavailable. Your title is kept.": "البث غير متاح. تم الاحتفاظ بالعنوان.", "Voice note": "رسالة صوتية", "Record for at least one second.": "سجّل لمدة ثانية واحدة على الأقل.", "Your note": "ملاحظتك", "Letter text": "نص الرسالة", "No letters on the way": "لا توجد رسائل في الطريق", "Letter delivery": "توصيل رسالة", "Add an introduction and an interest to find pen pals.": "أضف نبذة عنك واهتماماً للعثور على أصدقاء للمراسلة.", "New friends. Thoughtful letters.": "أصدقاء جدد. رسائل من القلب.", "Your drafts, profile, posts, saved content, reports and settings are stored in this browser.": "تُحفظ مسوداتك وملفك ومنشوراتك ومحتواك المحفوظ وبلاغاتك وإعداداتك في هذا المتصفح.", "Doemet is for adults aged 18 and over. Respect other people’s privacy. Harassment, sexual exploitation, threats, scams and illegal content are not permitted. Do not share another person’s private information.": "Doemet مخصص للبالغين من عمر 18 عاماً. احترم خصوصية الآخرين. لا يُسمح بالمضايقة أو الاستغلال الجنسي أو التهديدات أو الاحتيال أو المحتوى غير القانوني. لا تشارك معلومات الآخرين الخاصة.", "Terms": "الشروط", "Privacy Policy": "سياسة الخصوصية", "I agree to the Terms and have read the Privacy Policy": "أوافق على الشروط وقد قرأت سياسة الخصوصية", "Read both documents to enable the checkbox.": "اقرأ الوثيقتين لتفعيل مربع الموافقة.", "Read note": "اقرأ الملاحظة", "Note text": "نص الملاحظة", "Attached photo": "صورة مرفقة", "Your profile, drafts, posts, saved content, reports, settings and agreement choices are stored in this browser.": "تُحفظ بيانات ملفك ومسوداتك ومنشوراتك ومحتواك المحفوظ وبلاغاتك وإعداداتك واختيارات الموافقة في هذا المتصفح.", "Blocking and reporting are free. Conversations begin by mutual choice. Live rooms require active moderation.": "الحظر والإبلاغ مجانيان. تبدأ المحادثات بموافقة الطرفين. تتطلب غرف البث المباشر إشرافًا نشطًا.", "Read Terms and Privacy Policy": "قراءة الشروط وسياسة الخصوصية", "Close policy": "إغلاق السياسة"};
let languageBusy=false;
const localeTextSources=new WeakMap(),localeAttributeSources=new WeakMap();
const localeSkip='[data-no-i18n],script,style,textarea,.person-caption h1,.detail-caption,.voice-message-link b,.voice-message-detail>p,.voice-message-list p,.voice-bubble-content>small,.profile-title h1,.profile-title p,.connection-name h2,.paper,#dm-whisper,.draft-open small,.bottle-review-text,.host-preview-art~h2';
function appLanguage(){return state.language==='ar'?'ar':'en';}
function translateUI(text){
 if(appLanguage()!=='ar')return text;
 const clean=text.trim();if(!clean)return text;
 let translated=arabicUI[clean];
 if(translated===undefined){
  const patterns=[
   [/^A postcard from (.+)$/,m=>'بطاقة بريدية من '+m[1]],[/^By (.+)$/,m=>'من '+m[1]],[/^To (.+)$/,m=>'إلى '+m[1]],[/^Public · (.+)$/,m=>'عام · '+m[1]],
   [/^(.+) · pen pal$/,m=>m[1]+' · صديق المراسلة'],[/^(.+) · Public$/,m=>m[1]+' · عام'],
   [/^Waiting for (.+) to accept\.$/,m=>'بانتظار موافقة '+m[1]+'.'],
   [/^(.+) would like to exchange slow letters\.$/,m=>m[1]+' يرغب في تبادل الرسائل الهادئة.'],
   [/^Also block (.+)$/,m=>'حظر '+m[1]+' أيضًا'],[/^Block (.+)\?$/,m=>'هل تريد حظر '+m[1]+'؟'],
   [/^Block (.+)$/,m=>'حظر '+m[1]],[/^Unblock (.+)\?$/,m=>'هل تريد إلغاء حظر '+m[1]+'؟'],
   [/^Report or block (.+)$/,m=>'الإبلاغ عن '+m[1]+' أو حظره'],[/^View (.+) profile$/,m=>'عرض ملف '+m[1]],
   [/^Play voice message, (\d+) seconds$/,m=>'تشغيل رسالة صوتية مدتها '+m[1]+' ثانية'],
  ];
  for(const [pattern,replace] of patterns){const match=clean.match(pattern);if(match){translated=replace(match);break;}}
 }
 return translated===undefined?text:text.replace(clean,translated);
}
function sourceText(node){const saved=localeTextSources.get(node);return saved&&node.nodeValue===saved.output?saved.source:node.nodeValue;}
function sourceAttribute(el,key){const saved=localeAttributeSources.get(el)?.[key],current=el.getAttribute(key);return saved&&current===saved.output?saved.source:current;}
function sourceClone(el){
 const copy=el.cloneNode(true),a=document.createTreeWalker(el,NodeFilter.SHOW_ALL),b=document.createTreeWalker(copy,NodeFilter.SHOW_ALL);
 let n=a.currentNode,c=b.currentNode;
 do{if(n.nodeType===3)c.nodeValue=sourceText(n);else if(n.nodeType===1)for(const key of ['aria-label','placeholder','title'])if(n.hasAttribute(key))c.setAttribute(key,sourceAttribute(n,key));n=a.nextNode();c=b.nextNode();}while(n&&c);
 return copy;
}
function applyLanguage(){
 languageObserver.disconnect();
 root.lang=appLanguage();root.dir=appLanguage()==='ar'?'rtl':'ltr';document.documentElement.lang=appLanguage();
 // Option text can change, but values must stay stable for recipients and topic IDs.
 root.querySelectorAll('option:not([value])').forEach(o=>o.setAttribute('value',o.textContent));
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while(n=walk.nextNode()){
  if(n.parentElement?.closest(localeSkip))continue;
  const source=sourceText(n),output=translateUI(source);localeTextSources.set(n,{source,output});if(n.nodeValue!==output)n.nodeValue=output;
 }
 root.querySelectorAll('[aria-label],[placeholder],[title]').forEach(el=>{
  if(el.closest('[data-no-i18n]'))return;
  const attrs=localeAttributeSources.get(el)||{};
  for(const key of ['aria-label','placeholder','title'])if(el.hasAttribute(key)){const source=sourceAttribute(el,key),output=translateUI(source);attrs[key]={source,output};if(source!==null&&el.getAttribute(key)!==output)el.setAttribute(key,output);}
  localeAttributeSources.set(el,attrs);
 });
 languageObserver.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','title']});
}
const languageObserver=new MutationObserver(applyLanguage);
function settingsView(){
 const row=(a,t)=>`<button class="menurow" data-a="${a}"><span class="grow">${t}</span>${ico('chevron-right')}</button>`;
 sheet('Settings & account',`<div class="settings-compact"><label class="settings-language-row" for="dm-settings-language"><span>Language</span><span class="select-wrap"><select id="dm-settings-language" data-settings-language aria-label="App language" data-no-i18n><option value="en" ${appLanguage()==='en'?'selected':''}>English</option><option value="ar" ${appLanguage()==='ar'?'selected':''}>العربية</option></select>${ico('chevron-down')}</span></label><section id="settings-safety" class="settings-section"><h3>Safety</h3>${row('report-history','Your reports')}${row('blocked','Blocked people')}${row('community','Community guidelines')}</section><section class="settings-section">${row('privacy','Privacy policy')}${row('terms','Terms of service')}</section><a class="settings-support-card" id="settings-support" href="mailto:doemet@gmail.com"><span class="support-icon">${ico('mail')}</span><span><b>Contact support</b><small data-no-i18n>doemet@gmail.com</small></span>${ico('arrow-up-right')}</a><section class="settings-section settings-account">${row('sign-out','Sign out')}${row('delete-account','Delete account')}</section><p id="dm-settings-error" class="error" role="alert"></p></div>`);
}

function languageView(){
 sheet('Language',`<p class="language-intro">App language</p><div class="language-options" role="radiogroup" aria-label="App language">${[['en','English','English'],['ar','العربية','Arabic']].map(([code,label,accessible])=>`<button class="language-option ${appLanguage()===code?'selected':''}" role="radio" aria-checked="${appLanguage()===code}" data-language="${code}" aria-label="${accessible}" data-no-i18n lang="${code}"><span>${label}</span><span class="language-check" aria-hidden="true">${appLanguage()===code?ico('check'):''}</span></button>`).join('')}</div><p class="language-note">Applies to the app interface. Posts and messages stay in their original language.</p><p id="dm-language-error" class="error" role="alert"></p>`);
}
async function chooseLanguage(next){
 if(languageBusy||!['en','ar'].includes(next)||next===appLanguage())return;
 const fromSettings=!!overlay.querySelector('#dm-settings-language'),before=state.language,controls=[...overlay.querySelectorAll('button')].map(el=>[el,el.disabled]);languageBusy=true;
 controls.forEach(([el])=>el.disabled=true);overlay.setAttribute('aria-busy','true');state.language=next;
 try{await persistSafety();if(fromSettings){settingsView();root.querySelector('#dm-settings-language')?.focus();}else{languageView();root.querySelector('[data-language="'+next+'"]')?.focus();}applyLanguage();}
 catch{state.language=before;if(fromSettings)overlay.querySelector('#dm-settings-language').value=before||'en';const error=root.querySelector(fromSettings?'#dm-settings-error':'#dm-language-error');if(error)error.textContent='Could not save the language. Your previous language is kept. Try again.';applyLanguage();}
 finally{languageBusy=false;overlay.removeAttribute('aria-busy');controls.forEach(([el,disabled])=>{if(el.isConnected)el.disabled=disabled;});}
}
actions.settings=settingsView;actions.language=()=>{settingsView();overlay.querySelector('#dm-settings-language').focus();};
safetyCenter=()=>settingsView();actions['safety-center']=safetyCenter;actions.about=()=>settingsView();
root.addEventListener('change',e=>{if(e.target.matches('[data-settings-language]'))chooseLanguage(e.target.value);});
root.addEventListener('click',e=>{const button=e.target.closest('[data-language]');if(button)chooseLanguage(button.dataset.language);});
root.addEventListener('keydown',e=>{
 const selected=e.target.closest('[data-language]');if(!selected||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();chooseLanguage(selected.dataset.language==='en'?'ar':'en');
});
applyLanguage();

// User-selected images remain on this device; no sample image is offered as an upload.
function photoStore(op,id,value){return new Promise((resolve,reject)=>{const req=indexedDB.open('doemet-user-photos-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('photos');req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Photo storage busy'));req.onsuccess=()=>{const db=req.result,tx=db.transaction('photos',op==='get'?'readonly':'readwrite'),s=tx.objectStore('photos');let result;const q=op==='get'?s.get(id):op==='put'?s.put(value,id):op==='delete'?s.delete(id):s.clear();q.onsuccess=()=>result=q.result;tx.oncomplete=()=>{db.close();resolve(result)};tx.onerror=()=>{db.close();reject(tx.error)};tx.onabort=()=>{db.close();reject(tx.error||Error('Photo storage interrupted'))}}})}
function photoDataURL(file){return new Promise((resolve,reject)=>{
 const reader=new FileReader(),status=document.createElement('div');status.className='form-hint';status.setAttribute('role','status');
 const anchor=overlay.querySelector('#dm-photo-error,#dm-bottle-photo-error,#dm-slow-photo-error,#dm-avatar-error');
 if(anchor)anchor.after(status);
 reader.onprogress=e=>{if(e.lengthComputable){status.innerHTML=`<span>${translateUI('Reading photo…')}</span><progress max="${e.total}" value="${e.loaded}" aria-label="${translateUI('Photo preparation')}"></progress>`;}};
 reader.onload=()=>{status.remove();resolve(reader.result)};reader.onerror=()=>{status.remove();reject(reader.error)};reader.onabort=()=>{status.remove();reject(Error('Photo reading cancelled'))};reader.readAsDataURL(file);
})}
async function hydrateUserPhotos(){try{const ids=[...new Set([...(state.userPhotos||[]),...(state.avatarId?[state.avatarId]:[])])];await Promise.all(ids.map(async id=>{const data=await photoStore('get',id);if(data)photos[id]=data}));if(ids.length){const avatar=overlay.querySelector('#dm-avatar-preview');if(avatar&&state.avatarId&&photos[state.avatarId]&&!profilePhotoDraft){avatar.src=photos[state.avatarId];avatar.hidden=false;overlay.querySelector('.profile-monogram')?.remove();overlay.querySelector('[data-a=avatar-choose]')?.setAttribute('aria-label',translateUI('Change photo'));}const editing=!overlay.hidden&&!!root.querySelector('#dm-caption');if(editing)publish(overlay.dataset.postMode==='edit');else if(overlay.hidden)render()}}catch{toast('Your photos could not be loaded. Try reopening the app.')}}
let photoBusy=false;
actions['post-choose']=()=>root.querySelector('#dm-photo-file')?.click();
root.addEventListener('change',async e=>{if(e.target.id!=='dm-photo-file')return;const file=e.target.files?.[0],err=root.querySelector('#dm-photo-error');if(!file)return;if(!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type)||file.size>12*1024*1024){err.textContent='Choose a JPG, PNG, WebP or AVIF photo under 12 MB.';e.target.value='';return}if(photoBusy)return;photoBusy=true;err.textContent='Saving your photo…';const id='user-photo:'+Date.now()+':'+Math.random().toString(36).slice(2,8),previous=state.userPhotos||[],oldPhoto=selectedPhoto,edit=overlay.dataset.postMode==='edit';try{const data=await photoDataURL(file);const image=new Image();image.src=data;await image.decode();await photoStore('put',id,data);photos[id]=data;state.userPhotos=[id,...previous];selectedPhoto=id;rememberPostDraft();await persistSafety();publish(edit)}catch{e.target.value='';state.userPhotos=previous;selectedPhoto=oldPhoto;delete photos[id];await photoStore('delete',id).catch(()=>{});if(err.isConnected)err.textContent='Could not save this photo. Please try again.'}finally{photoBusy=false}});
root.addEventListener('click',e=>{const b=e.target.closest('[data-user-photo]');if(!b||photoBusy)return;const id=b.dataset.userPhoto;if(!photos[id])return;const edit=overlay.dataset.postMode==='edit';selectedPhoto=id;rememberPostDraft();publish(edit)});
async function saveUserMoment(edit){if(photoBusy)return;const err=root.querySelector('#dm-photo-error'),input=root.querySelector('#dm-caption');if(!selectedPhoto||!photos[selectedPhoto]||!state.userPhotos?.includes(selectedPhoto)){err.textContent='Choose one of your own photos first.';return}if(!input?.value.trim()){const field=root.querySelector('#dm-caption-error');if(field)field.textContent='Add a few words for your moment.';else toast('Add a few words for your moment.');return}if(checkTextField('#dm-caption','dm-caption-error'))return;photoBusy=true;const controls=[...overlay.querySelectorAll('button,input')].map(el=>[el,el.disabled]);controls.forEach(([el])=>el.disabled=true);const oldPosts=state.posts,oldDraft=state.postDraft,oldPhoto=state.postPhoto,oldEdits=state.editDrafts;const title=input.value.trim(),id=edit?selectedMoment?.id:Date.now();try{state.posts=edit?(state.posts||[]).map(m=>m.id===id?{...m,title,photo:selectedPhoto}:m):[{id,photo:selectedPhoto,title,name:state.name,mine:true},...(state.posts||[])];if(edit){state.editDrafts={...(state.editDrafts||{})};delete state.editDrafts[id]}else{state.postDraft='';state.postPhoto=null}await persistSafety();if(edit){selectedMoment=state.posts.find(m=>m.id===id);momentDetail(id)}else{state.page='home';state.feed='Mine';render();toast('Saved.')}}catch{state.posts=oldPosts;state.postDraft=oldDraft;state.postPhoto=oldPhoto;state.editDrafts=oldEdits;if(err.isConnected)err.textContent='Could not save. Your draft is still here. Try again.'}finally{photoBusy=false;controls.forEach(([el,disabled])=>{if(el.isConnected)el.disabled=disabled})}}
actions['post-add']=()=>saveUserMoment(false);actions['post-update']=()=>saveUserMoment(true);
const deleteDemoWithPhotos=actions['delete-confirm'];actions['delete-confirm']=async()=>{try{await photoStore('clear');await deleteDemoWithPhotos()}catch{toast('Could not clear photos. Please try again.')}};
hydrateUserPhotos();
// A public bottle can carry one optional image selected by its author.
function bottlePhotoComposer(topic){const id=state.bottlePhotoDrafts?.[topic],src=id&&photos[id];return `<div class="bottle-attachment">${src?`<div class="bottle-photo-preview"><img src="${src}" alt="Your bottle photo"><button class="bottle-photo-remove" data-a="bottle-photo-remove" aria-label="Remove photo">${ico('trash-2')}</button></div>`:`<button class="bottle-photo-add" data-a="bottle-photo-choose">${ico('image-plus')} <span>Add a photo</span></button>`}<input id="dm-bottle-file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden><p id="dm-bottle-photo-error" class="error" role="alert"></p></div>`}
actions['bottle-photo-choose']=()=>root.querySelector('#dm-bottle-file')?.click();
actions['bottle-photo-remove']=async()=>{if(photoBusy)return;const topic=root.querySelector('#dm-to')?.value;if(!topic)return;const old=state.bottlePhotoDrafts?.[topic],err=root.querySelector('#dm-bottle-photo-error');delete state.bottlePhotoDrafts[topic];rememberMessageDraft();photoBusy=true;try{await persistSafety();compose(overlay.dataset.fromRoom==='true')}catch{state.bottlePhotoDrafts[topic]=old;rememberMessageDraft();if(err)err.textContent='Could not remove photo. Try again.'}finally{photoBusy=false}};
root.addEventListener('change',async e=>{if(e.target.id!=='dm-bottle-file')return;const file=e.target.files?.[0],err=root.querySelector('#dm-bottle-photo-error'),topic=root.querySelector('#dm-to')?.value;if(!file||!topic)return;if(!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type)||file.size>12*1024*1024){err.textContent='Choose a JPG, PNG, WebP or AVIF photo under 12 MB.';e.target.value='';return}if(photoBusy)return;photoBusy=true;const buttons=[...overlay.querySelectorAll('button,input,select,textarea')].map(x=>[x,x.disabled]);buttons.forEach(([x])=>x.disabled=true);err.textContent='Saving your photo…';const id='user-photo:'+Date.now()+':'+Math.random().toString(36).slice(2,8),previous=state.userPhotos||[],previousDrafts={...(state.bottlePhotoDrafts||{})},fromRoom=overlay.dataset.fromRoom==='true';try{rememberMessageDraft();const data=await photoDataURL(file),img=new Image();img.src=data;await img.decode();await photoStore('put',id,data);photos[id]=data;state.userPhotos=[id,...previous];state.bottlePhotoDrafts={...previousDrafts,[topic]:id};rememberMessageDraft();await persistSafety();compose(fromRoom)}catch{e.target.value='';state.userPhotos=previous;state.bottlePhotoDrafts=previousDrafts;rememberMessageDraft();delete photos[id];await photoStore('delete',id).catch(()=>{});if(err.isConnected)err.textContent='Could not save this photo. Please try again.'}finally{photoBusy=false;buttons.forEach(([x,disabled])=>{if(x.isConnected)x.disabled=disabled})}});
let bottleSaving=false;
actions['bottle-confirm']=async()=>{const pending=pendingPublicBottle;if(!pending||bottleSaving)return;const err=root.querySelector('#dm-bottle-save-error');if(pending.photo&&!photos[pending.photo]){err.textContent='Your photo is unavailable. Go back and choose it again.';return}if(state.sent.some(m=>m.carrier===4)){err.textContent='Your bottle is already queued. Find it in Bottles.';return}bottleSaving=true;const controls=[...overlay.querySelectorAll('button')].map(x=>[x,x.disabled]);controls.forEach(([x])=>x.disabled=true);const beforeSent=state.sent,beforeDrafts=state.messageDrafts,beforePhotos=state.bottlePhotoDrafts,beforeMedia=state.slowMediaDrafts;try{state.sent=[...state.sent,{id:crypto.randomUUID(),delivery:{requiresReview:true,windowHours:24},localOnly:true,paper:pending.paper||'classic',text:pending.text,carrier:4,to:pending.topic,photo:pending.photo,sticker:pending.sticker,visibility:'public',author:state.name}];state.messageDrafts={...(state.messageDrafts||{})};delete state.messageDrafts[draftKey(pending.topic,true)];state.bottlePhotoDrafts={...(state.bottlePhotoDrafts||{})};delete state.bottlePhotoDrafts[pending.topic];state.slowMediaDrafts={...(state.slowMediaDrafts||{})};delete state.slowMediaDrafts[draftKey(pending.topic,true)];await persistSafety();pendingPublicBottle=null;resetViewHistory();outgoingDetail(state.sent[state.sent.length-1].id)}catch{state.sent=beforeSent;state.messageDrafts=beforeDrafts;state.bottlePhotoDrafts=beforePhotos;state.slowMediaDrafts=beforeMedia;if(err?.isConnected)err.textContent='Could not save. Your words and photo are still here. Try again.'}finally{bottleSaving=false;controls.forEach(([x,disabled])=>{if(x.isConnected)x.disabled=disabled})}};
// Shared optional attachments for the five slow-message carriers. They remain local in this prototype.
function slowMediaComposer(target,key){const m=state.slowMediaDrafts?.[key]||{},pic=state.carrier===4?bottlePhotoComposer(target):`<div class="bottle-attachment">${m.photo&&photos[m.photo]?`<div class="bottle-photo-preview"><img src="${photos[m.photo]}" alt="Your selected photo"><button class="bottle-photo-remove" data-a="slow-photo-remove" aria-label="Remove photo">${ico('trash-2')}</button></div>`:`<button class="bottle-photo-add" data-a="slow-photo-choose">${ico('image-plus')} <span>Add a photo</span></button>`}<input id="dm-slow-photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden><p id="dm-slow-photo-error" class="error" role="alert"></p></div>`;return pic}
actions['slow-photo-choose']=()=>root.querySelector('#dm-slow-photo')?.click();
actions['slow-photo-remove']=async()=>{if(photoBusy)return;const key=overlay.dataset.messageKey,old={...(state.slowMediaDrafts?.[key]||{})},err=root.querySelector('#dm-slow-photo-error'),fromRoom=overlay.dataset.fromRoom==='true';state.slowMediaDrafts={...(state.slowMediaDrafts||{}),[key]:{...old,photo:null}};rememberMessageDraft();photoBusy=true;try{await persistSafety();compose(fromRoom)}catch{state.slowMediaDrafts[key]=old;rememberMessageDraft();if(err)err.textContent='Could not remove photo. Try again.'}finally{photoBusy=false}};
root.addEventListener('change',async e=>{if(e.target.id!=='dm-slow-photo')return;const file=e.target.files?.[0],err=root.querySelector('#dm-slow-photo-error'),key=overlay.dataset.messageKey;if(!file||!key||photoBusy)return;if(!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type)||file.size>12*1024*1024){err.textContent='Choose a JPG, PNG, WebP or AVIF photo under 12 MB.';e.target.value='';return}photoBusy=true;const controls=[...overlay.querySelectorAll('button,input,select,textarea')].map(x=>[x,x.disabled]);controls.forEach(([x])=>x.disabled=true);err.textContent='Saving your photo…';const id='user-photo:'+Date.now()+':'+Math.random().toString(36).slice(2,8),oldPhotos=state.userPhotos||[],oldMedia={...(state.slowMediaDrafts?.[key]||{})},fromRoom=overlay.dataset.fromRoom==='true';try{const data=await photoDataURL(file),img=new Image();img.src=data;await img.decode();await photoStore('put',id,data);photos[id]=data;state.userPhotos=[id,...oldPhotos];state.slowMediaDrafts={...(state.slowMediaDrafts||{}),[key]:{...oldMedia,photo:id}};rememberMessageDraft();await persistSafety();compose(fromRoom)}catch{e.target.value='';state.userPhotos=oldPhotos;state.slowMediaDrafts={...(state.slowMediaDrafts||{}),[key]:oldMedia};rememberMessageDraft();delete photos[id];await photoStore('delete',id).catch(()=>{});if(err.isConnected)err.textContent='Could not save this photo. Please try again.'}finally{photoBusy=false;controls.forEach(([x,disabled])=>{if(x.isConnected)x.disabled=disabled})}});
actions['slow-emoji-toggle']=()=>{const panel=root.querySelector('#dm-slow-emoji'),button=root.querySelector('[data-a="slow-emoji-toggle"]');if(!panel)return;panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)panel.innerHTML=`<div class="emoji-grid" role="group" aria-label="Emoji">${basicEmoji.map(([emoji,label],i)=>`<button data-slow-emoji="${i}" aria-label="${esc(label)}">${emoji}</button>`).join('')}</div>`};
root.addEventListener('click',e=>{const b=e.target.closest('[data-slow-emoji]');if(!b)return;const emoji=basicEmoji[Number(b.dataset.slowEmoji)]?.[0],input=root.querySelector('#dm-message'),error=root.querySelector('#dm-error');if(emoji&&insertBasicEmoji(input,emoji,error)){root.querySelector('#dm-slow-emoji').hidden=true;root.querySelector('[data-a="slow-emoji-toggle"]').setAttribute('aria-expanded','false')}});

let slowSending=false;
const sendBeforeAttachments=actions.send;
function slowMessageSnapshot(){
 const key=overlay.dataset.messageKey,media=state.slowMediaDrafts?.[key]||{};
 return {id:crypto.randomUUID(),key,localOnly:true,text:root.querySelector('#dm-message')?.value.trim()||'',to:root.querySelector('#dm-to')?.value||'',carrier:state.carrier,paper:state.stationeryDrafts?.[key]||'classic',sender:state.name,photo:media.photo||null,sticker:media.sticker||null,delivery:pendingDeliveryPlan, draftVersion:JSON.stringify(state.messageDrafts?.[key]||null)};
}
async function queueSlowMessage(message){
 if(slowSending||photoBusy)return;
 const err=root.querySelector('#dm-review-error')||root.querySelector('#dm-error');
 if(state.sent.some(m=>m.id===message.id)){resetViewHistory();return outgoingDetail(message.id);}
 if(typeof connectionStatus==='function'&&connectionStatus(message.to.split(' · ')[0])!=='connected'){err.textContent='Connect with this person before sending a letter.';return;}
 if(message.photo&&!photos[message.photo]){err.textContent='Your photo is unavailable. Choose it again.';return;}
 if(!message.text&&!message.photo){err.textContent='Add a message or a photo.';return;}
 if(message.draftVersion!==undefined&&JSON.stringify(state.messageDrafts?.[message.key]||null)!==message.draftVersion){err.textContent='Your draft changed. Return to editing and review it again.';return;}
 slowSending=true;const buttons=[...overlay.querySelectorAll('button,input,select,textarea')].map(x=>[x,x.disabled]);buttons.forEach(([x])=>x.disabled=true);
 const oldSent=state.sent,oldDrafts=state.messageDrafts,oldMedia=state.slowMediaDrafts;
 try{
  const {key,draftVersion,...record}=message;state.sent=[...oldSent,record];state.messageDrafts={...(oldDrafts||{})};delete state.messageDrafts[key];state.slowMediaDrafts={...(oldMedia||{})};delete state.slowMediaDrafts[key];
  await persistSafety();resetViewHistory();outgoingDetail(message.id);
 }catch{state.sent=oldSent;state.messageDrafts=oldDrafts;state.slowMediaDrafts=oldMedia;if(err?.isConnected)err.textContent='Could not save. Your draft is kept. Try again.';}
 finally{slowSending=false;buttons.forEach(([x,disabled])=>{if(x.isConnected)x.disabled=disabled})}
}
actions.send=async()=>{if(state.carrier===4)return sendBeforeAttachments();if(slowSending||photoBusy||requireConnection()||checkTextField('#dm-message','dm-error'))return;return queueSlowMessage(slowMessageSnapshot());};

actions['slow-preview']=()=>{const key=overlay.dataset.messageKey,media=state.slowMediaDrafts?.[key]||{},text=root.querySelector('#dm-message')?.value.trim()||'',to=root.querySelector('#dm-to')?.value||'';const model={paper:state.stationeryDrafts?.[key]||'classic',text:text||'Your message will appear here.',photo:media.photo?photos[media.photo]||'':'',carrier:state.carrier};sheet('Message preview',`<div class="paid-letter-heading"><h2>To ${esc(to.split(' · ')[0])}</h2></div><div class="received-card-stage">${paidMessageCard(model,false)}</div><button class="secondary spaced" data-a="close">Keep editing</button>`)};

// Registration and editing use the same fields and persist the same public profile.
const profileInterests=['Photography','Music','Books','Travel','Nature','Art','Winter','Vintage','Coffee','Slow living'];
const profileGroups=['The basics','Study & work','Interests & outlook'];
const profileInterestArt={Photography:'📷',Music:'🎵',Books:'📚',Travel:'✈️',Nature:'🌿',Art:'🎨',Winter:'❄️',Vintage:'📻',Coffee:'☕', 'Slow living':'🌙'};
let profileDraft=null,profilePhotoDraft=null,profileSaving=false,profilePhotoReading=false,setupStep=null,profileEditFromHome=false;
function ageFromBirthday(value){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return null;
 const [y,m,d]=value.split('-').map(Number),born=new Date(y,m-1,d),today=new Date();
 if(born.getFullYear()!==y||born.getMonth()!==m-1||born.getDate()!==d||born>today)return null;
 return today.getFullYear()-y-(today.getMonth()<m-1||(today.getMonth()===m-1&&today.getDate()<d)?1:0);
}
function showAgeLimit(){
 const field=overlay.querySelector('#dm-birthday'),error=overlay.querySelector('#dm-birthday-error');
 if(error){error.innerHTML='<span>Doemet is for adults. You must be 18 to set up a profile.</span><button class="textbtn" data-a="support">Contact support</button>';field?.setAttribute('aria-invalid','true');field?.focus();applyLanguage();return;}
 showPayment({stage:'age-limit',title:'Doemet is for adults.',description:'You must be 18 to set up a profile.',art:'',primary:'Done',secondary:'',next:d=>d.close()});
}
function beginProfile(step=null){
 const details=state.profileDetails||{};
 profileDraft={...details,name:step!==null&&!state.profileSetupComplete&&!state.profileDetails?'':state.name,bio:step!==null&&!state.profileSetupComplete&&!state.profileDetails?'':state.bio,interests:[...(details.interests||[])]};
 profilePhotoDraft=null;profilePhotoReading=false;setupStep=step;showProfileForm();if(state.ageIneligible)showAgeLimit();
}
function profileField(key,label,max,options={}){
 const id='dm-'+key,v=esc(profileDraft[key]??''),attrs=`id="${id}" aria-describedby="${id}-error" dir="auto"`;
 const hint=options.hint ? ` placeholder="${esc(options.hint)}"` : '';
 let control;
 if(options.select){
  control=`<div class="select-wrap"><select ${attrs}>${[['','Not shown'],...options.select.map(x=>[x,x])].map(([value,text])=>`<option value="${value}" ${value===profileDraft[key]?'selected':''}>${text}</option>`).join('')}</select>${ico('chevron-down')}</div>`;
 }else if(options.long){control=`<textarea ${attrs}${hint} maxlength="${max}" rows="3">${v}</textarea>`;}
 else control=`<input ${attrs}${hint} maxlength="${max}" value="${v}">`;
 const optional=label.endsWith(' · optional');if(optional)label=label.slice(0,-11);
 return `<div class="profile-field"><label for="${id}"><span>${label}</span>${optional?'<small>Optional</small>':''}</label>${control}<p id="${id}-error" class="error" role="alert"></p></div>`;
}
function profileVisibility(key,checked,label){
 return `<label class="profile-visibility-control"><input type="checkbox" id="dm-${key}" ${checked?'checked':''} aria-label="${label}"><span class="visibility-state"><span class="visibility-private">${ico('eye-off')}<span>Only me</span></span><span class="visibility-public">${ico('eye')}<span>Public</span></span></span></label>`;
}
function schoolProfileField(){
 return `<div class="profile-field"><div class="profile-field-heading"><label for="dm-school">School <small>Optional</small></label>${profileVisibility('showSchool',profileDraft.showSchool,'Show school on profile')}</div><input id="dm-school" dir="auto" maxlength="80" placeholder="School or university" aria-describedby="dm-school-error" value="${esc(profileDraft.school||'')}"><p id="dm-school-error" class="error" role="alert"></p></div>`;
}
function birthdayField(){
 const stored=state.profileBirthDate,age=ageFromBirthday(stored);
 return `<div class="profile-field"><label for="dm-birthday">Birthday</label><input type="text" inputmode="numeric" autocomplete="bday" placeholder="YYYY-MM-DD" maxlength="10" id="dm-birthday" aria-describedby="dm-birthday-hint dm-birthday-error" value="${esc(stored||profileDraft.birthday||'')}" ${stored?'readonly':''}><p class="form-hint" id="dm-birthday-hint">${stored?'Private. Contact support to correct it.':'Private. 18+ only.'}</p><p class="error" role="alert" id="dm-birthday-error"></p></div><div class="profile-age-visibility"><span><span>Age</span>${age!==null?` <b data-no-i18n>${age}</b>`:''}</span>${profileVisibility('showAge',profileDraft.showAge,'Show age on profile')}</div>`;
}
function profileFormGroup(i){
 const avatar=profilePhotoDraft||photos[state.avatarId]||'';
 if(i===0)return `<div class="profile-identity-grid"><div class="profile-photo-field"><button type="button" class="profile-photo-edit" data-a="avatar-choose" aria-label="${avatar?'Change photo':'Add photo'}"><span class="avatar">${avatar?`<img id="dm-avatar-preview" src="${avatar}" alt="Profile photo">`:`<span class="profile-monogram" aria-hidden="true">${ico('user')}</span><img id="dm-avatar-preview" hidden alt="Profile photo">`}</span><span class="avatar-add-mark" aria-hidden="true">${ico('plus')}</span></button><span class="profile-photo-caption" data-avatar-caption>Photo</span><input id="dm-avatar-file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden></div>${profileField('name','Name',50,{hint:'Your name'})}</div><p id="dm-avatar-error" class="error" role="alert"></p>`+
 profileField('bio','A little about you',320,{long:true,hint:'Books, late walks, little joys…'})+
 `<div class="profile-pair">${birthdayField()}${profileField('gender','Gender · optional',0,{select:['Woman','Man','Nonbinary','Self-described']})}</div>`+
 `<div id="dm-gender-custom" ${profileDraft.gender==='Self-described'?'':'hidden'}>${profileField('genderText','Your gender',50,{hint:'In your own words'})}</div>`;
 if(i===1)return schoolProfileField()+
 profileField('study','Field of study · optional',80,{hint:'What you study'})+profileField('occupation','Occupation · optional',80,{hint:'What you do'})+profileField('languages','Languages · optional',100,{hint:'English, Arabic…'});
 return `<div class="profile-field"><div class="profile-interest-label"><h4>Interests</h4><span class="profile-choice-hint">At least 1</span></div><div class="profile-interest-picker">${profileInterests.map(i=>`<button type="button" data-profile-interest="${i}" aria-pressed="${profileDraft.interests.includes(i)}">${profileInterestArt[i]?`<span aria-hidden="true">${profileInterestArt[i]}</span>`:''}<span>${i}</span></button>`).join('')}</div></div>`+
 profileField('outlook','I believe… · optional',240,{long:true,hint:'A small thought you live by'})+profileField('conversation','Ask me about… · optional',160,{long:true,hint:'Your favourite thing to talk about'});
}
function configureProfileSetupHeader(step){
 const header=overlay.querySelector('.sheet-header');header.classList.add('profile-setup-header');overlay.dataset.profileSetupStep=String(step);
 if(step>0)header.querySelector('button').dataset.a='setup-prev';
 const spacer=header.lastElementChild;spacer.outerHTML='<button class="textbtn setup-skip" data-a="setup-skip">Skip</button>';
}
function profileSetupIntro(step){
 const titles=['Hello, you.','Your world.','A little in common.'];
 return `<div class="profile-form-heading"><div><div class="profile-step-track" role="progressbar" aria-label="Set up your profile" aria-valuemin="1" aria-valuemax="3" aria-valuenow="${step+1}">${[0,1,2].map(i=>`<span class="${i<=step?'is-done':''}"></span>`).join('')}</div><h1>${titles[step]}</h1></div>${mascot([0,2,3][step],48)}</div>`;
}
function showProfileForm(){
 const setup=setupStep!==null,sections=setup?[setupStep]:[0,1,2];

 sheet(setup?'Set up your profile':'Edit profile',`<div class="profile-form ${setup?'is-setup':'is-edit'}">${setup?profileSetupIntro(setupStep):''}${sections.map(i=>`<section class="profile-paper-card" data-profile-group="${i}">${setup?'':`<div class="profile-card-heading"><h3>${profileGroups[i]}</h3>${mascot([0,2,3][i],38)}</div>`}${profileFormGroup(i)}${(setup&&(i===1||i===2))||(!setup&&i===2)?'<p class="profile-public-note">'+ico('eye')+'<span>Public profile details</span></p>':''}</section>`).join('')}<p id="dm-profile-error" class="error" role="alert"></p><button class="primary spaced" data-a="${setup&&setupStep<2?'setup-next':'profile-save'}">${setup&&setupStep<2?'Continue':'Save profile'}</button></div>`);

 if(setup)configureProfileSetupHeader(setupStep);
}
// Use an explicit ISO date field: browser-native date placeholders follow the OS language.
root.addEventListener('input',e=>{if(e.target.id!=='dm-birthday'||e.target.readOnly)return;const v=e.target.value;if(/^\d{8}$/.test(v))e.target.value=v.slice(0,4)+'-'+v.slice(4,6)+'-'+v.slice(6);});
actions.edit=()=>{profileEditFromHome=false;beginProfile();};
actions['complete-profile']=()=>{profileEditFromHome=true;beginProfile();};
forwardActions.add('complete-profile');
actions['setup-skip']=()=>actions['profile-save']();
actions['own-profile']=()=>ownPublicProfile();
actions['avatar-choose']=()=>root.querySelector('#dm-avatar-file')?.click();
root.addEventListener('doemet:setup',e=>{const step=Number(e.detail);if(Number.isInteger(step)&&step>=0&&step<=2)beginProfile(step);});
function captureProfile(check){
 for(const el of overlay.querySelectorAll('.profile-field input:not([type=checkbox]),.profile-field textarea,.profile-field select')){
  const key=el.id.slice(3);
  if(key==='genderText'&&root.querySelector('#dm-gender')?.value!=='Self-described'){profileDraft.genderText='';continue;}
  if(check&&checkTextField('#'+el.id,el.id+'-error'))return false;
  
  profileDraft[key]=el.value.trim();
 }
 const showAge=overlay.querySelector('#dm-showAge');if(showAge)profileDraft.showAge=showAge.checked;
 const school=overlay.querySelector('#dm-showSchool');if(school)profileDraft.showSchool=school.checked;
 return true;
}
async function confirmBirthday(required){
 if(state.ageIneligible){showAgeLimit();return false;}
 if(state.profileBirthDate)return true;
 const field=overlay.querySelector('#dm-birthday'),value=profileDraft.birthday;
 if(!required&&!value)return true;
 const age=ageFromBirthday(value),error=overlay.querySelector('#dm-birthday-error');
 if(age===null||age>120){if(error){error.textContent='Enter a valid date of birth.';field.setAttribute('aria-invalid','true');field.focus();}return false;}
 const controls=[...overlay.querySelectorAll('button,input,textarea,select')];controls.forEach(b=>b.disabled=true);
 profileSaving=true;
 if(age<18)state.ageIneligible=true;else state.profileBirthDate=value;
 try{await persistSafety();if(age<18){showAgeLimit();return false;}return true;}
 catch{delete state.ageIneligible;delete state.profileBirthDate;if(error)error.textContent='Could not save your birthday. Try again.';return false;}
 finally{controls.forEach(b=>b.disabled=false);profileSaving=false;if(state.ageIneligible)overlay.querySelector('#dm-birthday')?.focus();}
}
actions['setup-next']=async()=>{
 if(profileSaving||profilePhotoReading||!captureProfile(true))return;
 if(setupStep===0&&!await confirmBirthday(false))return;
 setupStep++;showProfileForm();
};
actions['setup-prev']=()=>{if(!profileSaving){captureProfile(false);setupStep--;showProfileForm();}};
root.addEventListener('click',e=>{
 const chip=e.target.closest('[data-profile-interest]');if(!chip||!profileDraft)return;
 const name=chip.dataset.profileInterest;
 profileDraft.interests=profileDraft.interests.includes(name)?profileDraft.interests.filter(x=>x!==name):[...profileDraft.interests,name];
 chip.setAttribute('aria-pressed',String(profileDraft.interests.includes(name)));
});
root.addEventListener('change',async e=>{
 if(e.target.id==='dm-gender'){root.querySelector('#dm-gender-custom').hidden=e.target.value!=='Self-described';return;}
 if(e.target.id!=='dm-avatar-file')return;
 const file=e.target.files?.[0],err=overlay.querySelector('#dm-avatar-error'),draft=profileDraft;
 if(!file)return;
 if(!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type)||file.size>12*1024*1024){err.textContent='Choose a JPG, PNG, WebP or AVIF photo under 12 MB.';e.target.value='';return;}
 profilePhotoReading=true;
 const controls=[...overlay.querySelectorAll('button')];controls.forEach(b=>b.disabled=true);
 try{const data=await photoDataURL(file),image=new Image();image.src=data;await image.decode();if(profileDraft===draft&&err.isConnected){profilePhotoDraft=data;const img=overlay.querySelector('#dm-avatar-preview');img.src=data;img.hidden=false;overlay.querySelector('.profile-monogram')?.remove();overlay.querySelector('[data-a=avatar-choose]').setAttribute('aria-label','Change photo');err.textContent='';}}
 catch{err.textContent='Could not open photo. Choose another and try again.';e.target.value='';}
 finally{if(profileDraft===draft)profilePhotoReading=false;controls.forEach(b=>b.disabled=false);}
});
actions['profile-save']=async()=>{
 if(profileSaving||profilePhotoReading||!captureProfile(true))return;
 const setup=setupStep!==null;
 if(!await confirmBirthday(false))return;
 if(!state.profileBirthDate&&!state.adultConfirmed){
  showPayment({stage:'adult-confirmation',title:'Are you 18 or older?',description:'Doemet is for adults.',art:'',primary:'I am 18 or older',secondary:'Go back',next:async d=>{d.close();state.adultConfirmed=true;try{await persistSafety();actions['profile-save']();}catch{state.adultConfirmed=false;overlay.querySelector('#dm-profile-error').textContent='Could not save. Try again.';}}});return;
 }
 const {name,bio,birthday,...details}=profileDraft;
 const previous={name:state.name,bio:state.bio,profileDetails:state.profileDetails,avatarId:state.avatarId,posts:state.posts,page:state.page,feed:state.feed,profileSetupComplete:state.profileSetupComplete,exploreIndex:state.exploreIndex};
 let id;
 const controls=[...overlay.querySelectorAll('button,input,select,textarea')];controls.forEach(b=>b.disabled=true);profileSaving=true;
 try{
  if(profilePhotoDraft){id='avatar:'+Date.now()+':'+Math.random().toString(36).slice(2);await photoStore('put',id,profilePhotoDraft);photos[id]=profilePhotoDraft;state.avatarId=id;}
  state.name=name||state.name||'River';state.bio=bio;state.profileDetails=details;state.profileSetupComplete=!!(bio&&details.interests.length);state.exploreIndex=0;
  state.posts=(state.posts||[]).map(m=>({...m,name:state.name}));state.page=(setup||profileEditFromHome)?'home':'me';state.feed='For you';
  await persistSafety();profilePhotoDraft=null;profileDraft=null;setupStep=null;render();
  profileEditFromHome=false;toast('Profile updated.');
  if(id&&previous.avatarId)photoStore('delete',previous.avatarId).catch(()=>{});
 }catch{for(const [key,value] of Object.entries(previous)){if(value===undefined)delete state[key];else state[key]=value;}if(id){delete photos[id];await photoStore('delete',id).catch(()=>{});}overlay.querySelector('#dm-profile-error').textContent='Could not save your profile. Try again.';}
 finally{profileSaving=false;controls.forEach(b=>b.disabled=false);}
};
function accountWelcomeView(){
 sheet('Welcome',`<div class="account-welcome"><div class="account-welcome-brand">${brandWordmark()}</div><div class="account-welcome-photos"><img src="${photos[5]}" alt=""><img src="${photos[7]}" alt=""></div><div class="account-welcome-actions"><button class="primary apple-sign-in" data-a="account-apple" ${authCanContinue()?'':'disabled'}><img class="apple-sign-in-art lang-en" src="../素材/09-system-controls/apple-continue-en.png" alt=""><img class="apple-sign-in-art lang-ar" src="../素材/09-system-controls/apple-continue-ar.png" alt=""><span class="auth-action-label">Continue with Apple</span></button><button class="secondary email-sign-in" data-a="account-email" ${authCanContinue()?'':'disabled'}>Continue with email</button></div><div class="account-welcome-legal">${authConsentMarkup()}</div></div>`);
 overlay.querySelector('.sheet-header')?.remove();overlay.insertAdjacentHTML('afterbegin','<h2 id="dm-sheet-title" class="sr-only">Welcome</h2>');syncAuthConsent();authFocusTarget()?.focus({preventScroll:true});
}
function accountEmailView(){sheet('Email sign-in',`<label for="dm-account-email">Email</label><input id="dm-account-email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" value="${esc(state.signInEmail||'')}"><p id="dm-account-error" class="error" role="alert"></p><button class="primary spaced" data-a="account-email-next">Continue</button>`);}
actions['account-apple']=()=>{if(authCanContinue())toast('Sign-in unavailable');};
actions['account-email']=()=>{if(!authCanContinue())return;pendingView=snapshotView();accountEmailView();};forwardActions.add('account-email');
actions['account-email-next']=()=>{if(!authCanContinue())return;const field=overlay.querySelector('#dm-account-email'),error=overlay.querySelector('#dm-account-error');state.signInEmail=field.value.trim();if(!field.value||!field.validity.valid){error.textContent='Enter a valid email address.';field.focus();applyLanguage();return;}save();toast('Sign-in unavailable');};
actions['sign-out']=()=>{pendingView=null;showPayment({stage:'logout',title:'Sign out?',description:'',art:'',primary:'Sign out',next:async d=>{if(d.dataset.saving)return;d.dataset.saving='true';const controls=[...d.querySelectorAll('button')];controls.forEach(b=>b.disabled=true);const before=state.signedOutLocal;state.signedOutLocal=true;try{await persistSafety();d.close();resetViewHistory();accountWelcomeView();}catch{state.signedOutLocal=before;d.dataset.saving='';controls.forEach(b=>b.disabled=false);d.querySelector('#dm-payment-title').textContent='Could not sign out';d.querySelector('[data-a="payment-next"]').textContent='Try again';applyLanguage();}}});};
actions['delete-account']=()=>{pendingView=null;showPayment({stage:'delete-account',title:'Delete account?',description:'Your profile, letters and unused diamonds will be deleted.',art:'',primary:'Delete account',next:d=>{d.querySelector('#dm-payment-title').textContent='Account deletion unavailable';d.querySelector('#dm-payment-note').textContent='';d.querySelector('[data-a="payment-next"]').textContent='Try again';applyLanguage();}});};
const renderBeforeAccountGate=render;render=function(){if(state.signedOutLocal){close();accountWelcomeView();return;}return renderBeforeAccountGate();};
const closeBeforeAccountGate=actions.close;actions.close=()=>{if(state.signedOutLocal&&!viewHistory.length){accountWelcomeView();return;}closeBeforeAccountGate();};

// Isolated design samples populate artboards only; nothing is written by this event.
root.addEventListener('doemet:profile-sample',()=>{
 if(state.profileDetails!==null&&state.profileDetails!==undefined)return;
 state.name='River';state.bio='Collecting little moments and stories along the way.';state.avatarId=12;
 state.profileBirthDate='1997-04-18';state.adultConfirmed=true;state.profileSetupComplete=true;
 state.profileDetails={gender:'Woman',showAge:true,school:'University of the Arts London',showSchool:true,study:'Visual communication',occupation:'Illustrator',languages:'English, Arabic',interests:['Books','Photography','Nature'],outlook:'Small acts of kindness matter.',conversation:'Hidden bookshops and quiet walks.'};render();
});

// Long-press actions for actual slow-message detail views; no server recall is simulated.
let slowPressTimer=null,slowPressStart=null,slowActionText='',slowActionAuthor='';
function slowPressTarget(el){const title=overlay.dataset.viewTitle,allowed=['On your shore','A postcard from June','A postcard from River','Elliot’s whisper','Your travelling letter','Your public bottle'];if(!allowed.includes(title))return null;const paper=el.closest('.paper');if(!paper||!overlay.contains(paper))return null;return {paper,author:overlay.dataset.receivedKey?receivedPostcards.get(overlay.dataset.receivedKey)?.message.sender||'':title==='A postcard from June'?'June':title==='Elliot’s whisper'?'Elliot':title==='On your shore'?samplePublicBottle.author:''}}
function showSlowActions(target){const selected=slowPressTarget(target);if(!selected)return;slowActionText=selected.paper.innerText.trim();slowActionAuthor=selected.author;
 showPayment({stage:'message-actions',title:'Message actions',description:'',art:'',primary:'',secondary:'Cancel'});
 const dialog=overlay.querySelector('#dm-payment');dialog.querySelector('.payment-heading').insertAdjacentHTML('afterend',`<div class="safety-menu"><button class="menurow" data-a="slow-copy"><span>${ico('copy')} Copy</span></button>${slowActionAuthor?`<button class="menurow" data-a="slow-reply"><span>${ico('reply')} Reply</span></button>`:''}${!slowActionAuthor&&activeOutgoingId?'<button class="menurow" data-a="outgoing-cancel"><span>Cancel delivery</span></button>':''}</div><p id="dm-slow-action-error" class="error" role="alert"></p>`);icons();
}
root.addEventListener('pointerdown',e=>{const selected=slowPressTarget(e.target);if(!selected||e.pointerType==='mouse')return;clearTimeout(slowPressTimer);slowPressStart={x:e.clientX,y:e.clientY};const el=selected.paper;slowPressTimer=setTimeout(()=>{slowPressTimer=null;showSlowActions(el)},600)});
root.addEventListener('pointermove',e=>{if(slowPressStart&&Math.hypot(e.clientX-slowPressStart.x,e.clientY-slowPressStart.y)>10){clearTimeout(slowPressTimer);slowPressTimer=null;slowPressStart=null}});
for(const type of ['pointerup','pointercancel'])root.addEventListener(type,()=>{clearTimeout(slowPressTimer);slowPressTimer=null;slowPressStart=null});
root.addEventListener('contextmenu',e=>{if(!slowPressTarget(e.target))return;e.preventDefault();clearTimeout(slowPressTimer);slowPressTimer=null;showSlowActions(e.target)});
actions['slow-copy']=async()=>{const error=root.querySelector('#dm-slow-action-error');try{if(!navigator.clipboard?.writeText)throw Error('unavailable');await navigator.clipboard.writeText(slowActionText);overlay.querySelector('#dm-payment[open]')?.close();toast('Copied.')}catch{if(error)error.textContent='Could not copy here. Select the text and copy it instead.'}};
actions['slow-reply']=()=>{const name=slowActionAuthor;if(!name)return;overlay.querySelector('#dm-payment[open]')?.close();pendingView=snapshotView();if(connectionStatus(name)!=='connected'){connectionDetail(name);return}state.composeSource='person';state.composeRecipient=name+' · pen pal';state.carrier=2;compose()};

// Pricing and entitlements are design previews. No real balance, charge, or unlock exists.
const commerceAssets={"moonlit": "../素材/03-letter-paper/paper-moonlit-web.jpg", "ocean": "../素材/03-letter-paper/paper-ocean-web.jpg", "winter": "../素材/03-letter-paper/paper-snowy-window-web.jpg", "tapHand": "../素材/04-illustrations/tap-to-flip-hand.png", "emptyMailbox": "../素材/04-illustrations/empty-mailbox.png", "journey": "../素材/04-illustrations/letter-in-flight.png", "profileIncomplete": "../素材/04-illustrations/profile-incomplete.png", "diamond": "../素材/08-ui-icons/diamond.png"};
const paperThemes=[{id:'classic',name:'Classic',free:true},{id:'moonlit',name:'Moonlit post'},{id:'ocean',name:'Ocean letter'},{id:'winter',name:'Snowy window'}];
const diamondPacks=[{amount:100,price:'$0.99'},{amount:330,price:'$2.99'},{amount:700,price:'$5.99'}];
let paperKey='',paperTarget='',paperFromRoom=false,paperPreview='classic';
function diamondArt(){return `<span class="diamond-art" aria-hidden="true"><img src="${commerceAssets.diamond}" alt=""></span>`}
const messengerDiamonds = 10;
const paperPackDiamonds = 200;

// Keep the currency icon, value and spoken unit together in both languages.
function diamondPrice(amount, compact = false) {
  const label = appLanguage() === 'ar' ? amount.toLocaleString('ar') + ' ماسة' : amount + ' diamonds';
  const visible = compact ? amount.toLocaleString(appLanguage()) : label;
  return `<span class="diamond-price" data-no-i18n>${diamondArt()}<span>${visible}</span>${compact ? `<span class="currency-unit">${appLanguage()==='ar'?'ماسة':'diamonds'}</span>` : ''}</span>`;
}
function paperPackPrice(){
 return `<span class="pack-cost">${diamondPrice(paperPackDiamonds,true)} <span>once</span></span>`;
}
function paperName(id){return paperThemes.find(t=>t.id===id)?.name||'Classic'}
function stationeryEntry(key){
 const id=state.stationeryDrafts?.[key]||'classic';
 const classic=id==='classic';
 return `<button class="stationery-entry" data-a="stationery"><span class="stationery-entry-icon">${ico('mail')}</span><span class="grow"><span class="stationery-title"><b>${classic?'Classic paper':esc(paperName(id))}</b><span class="paper-state">${classic?'Free':'Theme'}</span></span><small class="paper-offer"><span>3 papers</span> ${diamondPrice(paperPackDiamonds,true)}</small></span>${ico('chevron-right')}</button>`;
}
function paperThumb(t){return t.free?'<span class="paper-classic-swatch"></span>':`<img src="${commerceAssets[t.id]}" alt="" draggable="false">`}
function stationeryGallery(){paperKey=overlay.dataset.messageKey||paperKey;paperTarget=overlay.dataset.messageTarget||paperTarget;paperFromRoom=overlay.dataset.fromRoom==='true';const current=state.stationeryDrafts?.[paperKey]||'classic';sheet('Letter paper',`<div class="paper-selection"><div class="paper-showcase"><div class="paper-carousel" id="paper-carousel" aria-label="Letter paper choices">${paperThemes.map((t,i)=>`<button class="paper-option" data-paper-preview="${t.id}" data-paper-index="${i}" aria-label="${t.name}"><span class="paper-thumb">${paperThumb(t)}</span></button>`).join('')}</div><div class="paper-current" aria-live="polite"><h2 id="paper-current-name"></h2><span id="paper-free-label" hidden>Free</span></div></div><div class="paper-selection-footer"><p id="dm-paper-error" class="error" role="alert"></p><button id="paper-apply" class="primary"></button></div></div>`);initPaperCarousel(current)}
function initPaperCarousel(current){
 const list=root.querySelector('#paper-carousel');
 if(!list)return;
 list.dataset.index=String(Math.max(0,paperThemes.findIndex(t=>t.id===current)));
 paintPaper();
 const readingDirection=appLanguage()==='ar'?-1:1;
 let start=null,swiped=false;
 list.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();movePaper((e.key==='ArrowRight'?1:-1)*readingDirection);
  list.querySelector('.is-current')?.focus({preventScroll:true});
 });
 list.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  swiped=false;start={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 list.addEventListener('pointercancel',()=>{start=null;});
 list.addEventListener('pointerup',e=>{
  if(!start||start.id!==e.pointerId)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;
  if(Math.abs(dx)<=35||Math.abs(dx)<=Math.abs(dy))return;
  swiped=true;movePaper((dx<0?1:-1)*readingDirection);
 });
 list.addEventListener('click',e=>{
  if(swiped&&e.detail){e.stopPropagation();e.preventDefault();}
  swiped=false;
 },true);
}
function paintPaper(){const list=root.querySelector('#paper-carousel');if(!list)return;list.scrollLeft=0;const index=Number(list.dataset.index),cards=[...list.querySelectorAll('.paper-option')];cards.forEach((card,i)=>{const d=i-index;card.style.setProperty('--card-offset',d);card.style.zIndex=String(10-Math.abs(d));card.classList.toggle('is-current',d===0);card.setAttribute('aria-current',String(d===0));card.tabIndex=Math.abs(d)>1?-1:0});const t=paperThemes[index];root.querySelector('#paper-current-name').textContent=t.name;root.querySelector('#paper-free-label').hidden=false;root.querySelector('#paper-free-label').textContent=t.free?'Free':'One-time unlock';
 const apply=root.querySelector('#paper-apply');
 apply.dataset.a=t.free?'paper-use-classic':'paper-purchase-info';
 paperPreview=t.id;apply.innerHTML=t.free?'Use Classic':`<span>Unlock 3 papers</span> ${diamondPrice(paperPackDiamonds,true)}`;
}
function movePaper(direction){const list=root.querySelector('#paper-carousel');if(!list)return;list.dataset.index=String(Math.max(0,Math.min(paperThemes.length-1,Number(list.dataset.index||0)+direction)));paintPaper()}

function stationeryPreview(id){const list=overlay.querySelector('#paper-carousel');if(!list)return;list.dataset.index=String(Math.max(0,paperThemes.findIndex(t=>t.id===id)));paintPaper();}

let paperSaving=false;
async function choosePaper(id,fromGallery=false){if(paperSaving)return;const before=state.stationeryDrafts,drafts={...(before||{})},error=root.querySelector('#dm-paper-error'),controls=[...overlay.querySelectorAll('button')].map(el=>[el,el.disabled]);drafts[paperKey]=id;state.stationeryDrafts=drafts;paperSaving=true;controls.forEach(([el])=>el.disabled=true);try{await persistSafety();actions.close();if(!fromGallery)actions.close()}catch{state.stationeryDrafts=before;if(error?.isConnected)error.textContent='Could not save your choice. Please try again.'}finally{paperSaving=false;controls.forEach(([el,disabled])=>{if(el.isConnected)el.disabled=disabled})}}
function diamondOffers(){
 return `<div class="diamond-list" role="group" aria-label="Diamond packs">${diamondPacks.map((p,i)=>`<button type="button" class="diamond-pack" data-diamond-pack="${i}"><b>${diamondPrice(p.amount,true)}</b><strong><bdi>${p.price} USD</bdi></strong></button>`).join('')}</div>`;
}
function walletActivity(wallet){
 const entries=Object.values(wallet?.operations||{}).reverse();
 return `<details class="wallet-activity" ${entries.length?'open':''}><summary><span>Activity</span>${ico('chevron-down')}</summary><div class="wallet-activity-body">${entries.length?entries.map(op=>{const credit=['credit','refund'].includes(op.kind),label={credit:'Top-up',paper:'Paper theme pack',send:'Letter delivery',refund:'Delivery refund'}[op.kind]||'Activity';return `<div class="wallet-activity-row"><div><b>${label}</b>${op.createdAt?`<small><bdi>${new Intl.DateTimeFormat(appLanguage(),{month:'short',day:'numeric'}).format(op.createdAt)}</bdi></small>`:''}</div><span class="wallet-change ${credit?'is-credit':''}" data-no-i18n><bdi dir="ltr">${credit?'+':'−'}${op.amount.toLocaleString(appLanguage())}</bdi><span class="currency-unit">${appLanguage()==='ar'?'ماسة':'diamonds'}</span></span></div>`}).join(''):'<p class="wallet-activity-empty">No activity yet.</p>'}</div></details>`;
}
function walletMarkup(balance,fixture=false,banner='',wallet=null){
 return `<div class="diamond-hero wallet-hero simple-wallet">${diamondArt()}<h1 class="center">${balance.toLocaleString(appLanguage())}</h1><p>Your balance</p></div>${banner}<div class="diamond-list wallet-packs">${diamondPacks.map((p,i)=>`<button class="diamond-pack wallet-pack" ${fixture?'data-fixture-pack':'data-diamond-pack'}="${i}"><span class="wallet-pack-count">${diamondArt()}<b>${p.amount.toLocaleString(appLanguage())}</b><span class="currency-unit">diamonds</span></span><strong class="wallet-pack-price"><bdi>${p.price}</bdi></strong></button>`).join('')}</div><p class="wallet-note"><span>Prices in USD.</span> <span>Diamonds never expire.</span></p>${walletActivity(wallet)}`;
}
function walletView(){sheet('Diamonds',walletMarkup(demoBalance));}
let designPurchasePack=diamondPacks[1],designPurchaseAttempt=1;

root.addEventListener('click',e=>{const b=e.target.closest('[data-paper-preview]');if(!b)return;const list=root.querySelector('#paper-carousel');const index=Number(b.dataset.paperIndex);if(list&&index!==Number(list.dataset.index)){list.dataset.index=String(index);paintPaper();return}stationeryPreview(b.dataset.paperPreview)});

// The prototype wallet has no funded balance. All confirmations stay local.
const demoBalance=0;
function paymentRow(label,amount){
 return `<div class="payment-row"><dt>${label}</dt><dd>${amount}</dd></div>`;
}
function showPayment({stage,title,description,art,rows='',offers=false,primary,next,secondary='Cancel',opener}){
 let dialog=overlay.querySelector('#dm-payment');
 if(!dialog){
  dialog=document.createElement('dialog');
  dialog.id='dm-payment';
  dialog.setAttribute('aria-labelledby','dm-payment-title');
  dialog.setAttribute('aria-describedby','dm-payment-note');
  const origin=opener||document.activeElement;
  overlay.append(dialog);
  dialog.addEventListener('close',()=>{
   dialog.remove();
   if(origin?.isConnected&&!origin.closest('[hidden]'))origin.focus({preventScroll:true});
  });
  dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const box=dialog.getBoundingClientRect();
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close();
  });
 }
 dialog.dataset.stage=stage;
 dialog.innerHTML=`<div class="payment-heading">${art?`<div class="payment-art" aria-hidden="true">${art}</div>`:""}<h2 id="dm-payment-title" tabindex="-1">${title}</h2><p id="dm-payment-note">${description}</p></div>${rows?`<dl class="payment-summary">${rows}</dl>`:''}${offers?diamondOffers():''}${primary?`<button class="primary" type="button" data-a="payment-next">${primary}</button>`:''}${secondary?`<button class="payment-cancel" type="button" data-a="payment-cancel">${secondary}</button>`:''}`;
 const confirm=dialog.querySelector('[data-a="payment-next"]');
 if(confirm)confirm.onclick=e=>{e.stopPropagation();next(dialog)};
 dialog.style.maxWidth="min(327px, calc(100% - 40px), "+(root.clientWidth-40)+"px)";
 if(!dialog.open)dialog.showModal();
 dialog.querySelector('h2').focus({preventScroll:true});
}
function diamondSpend({title,description,amount,unit,selecting=false,opener}){
 if(selecting)return;
 showPayment({stage:'shortfall',title:'Not enough diamonds',description:'',art:'',opener,
 rows:paymentRow('Needed',diamondPrice(Math.max(0,amount-demoBalance),true))+paymentRow('Balance',demoBalance.toLocaleString(appLanguage())),primary:'Get diamonds',next:d=>{d.close();pendingView=snapshotView();walletView();}});
}
function messengerPayment(selecting=false){
 const i=state.carrier;
 diamondSpend({title:'Send with '+carriers[i].name,description:'10 diamonds per letter. Charged once after the service accepts it. No reply is guaranteed.',art:mascot(i,48),amount:messengerDiamonds,unit:'per message',selecting,
  opener:selecting?overlay.querySelector('[data-compose-carrier="'+i+'"]'):overlay.querySelector('[data-a="send"]')});
}
function paperPayment(){
 const art=paperThemes.filter(t=>!t.free).map(t=>`<img class="payment-swatch" src="${commerceAssets[t.id]}" alt="">`).join('');
 diamondSpend({title:'Unlock theme pack',description:'All 3 papers · unlimited reuse. Sending fees separate.',art,amount:paperPackDiamonds,unit:'once'});
}
function packPayment(pack,opener){
 showPayment({stage:'pack',title:'Buy diamonds',description:'',art:'',opener,
  rows:paymentRow('Diamonds',diamondPrice(pack.amount,true))+paymentRow('Total',`<bdi>${pack.price} USD</bdi>`),
  primary:'Confirm',next:d=>{d.close();toast('Purchases unavailable. No payment was taken.');}
 });
}
Object.assign(actions,{
 stationery:stationeryGallery,'paper-use-classic':()=>choosePaper('classic',true),
 'paper-use':()=>paperPreview==='classic'?choosePaper('classic',!!overlay.querySelector('#paper-carousel')):paperPayment(),
 'paper-purchase-info':paperPayment,'payment-cancel':()=>overlay.querySelector('#dm-payment[open]')?.close(),
 wallet:walletView,diamonds:walletView
});
root.addEventListener('click',e=>{
 const pack=e.target.closest('[data-diamond-pack]');
 if(pack)packPayment(diamondPacks[Number(pack.dataset.diamondPack)],pack);
});
const writeWithMessenger=actions.compose;
actions.compose=()=>{writeWithMessenger();if(state.carrier<2&&overlay.querySelector('.send-methods'))messengerPayment(true)};
const sendBeforeCommerce=actions.send;
actions.send=()=>{
 if(!root.querySelector('#dm-message')?.value.trim()&&!state.slowMediaDrafts?.[overlay.dataset.messageKey]?.photo)return sendBeforeCommerce();
 if(checkTextField('#dm-message','dm-error')||requireConnection())return;
 if((state.stationeryDrafts?.[overlay.dataset.messageKey]||'classic')!=='classic')return paperPayment();
 if(state.carrier<2)return messengerPayment();
 return sendBeforeCommerce();
};

// Product rules confirmed 2026-11-23. Local flows do not imply a connected service.
const carrierDetails=[
 'Based on your selected cities. Arrival shown before payment.',
 'Flies 18:00–06:00 in your time zone. Pauses by day.',
 '09:00 in your pen pal’s time zone.',
 'Text reveals gradually. Photos unlock at the end.',
 'Public and signed. Up to 24 hours after review.'
];
carriers.forEach((c,i)=>c.rule=carrierDetails[i]);
carriers[1].time='2 night-flight hours';
actions.rules=rules;
function removeConnection(){
 if(connectionStatus(selectedConnection)!=='connected')return;
 sheet('Remove connection',`<h2 data-no-i18n>${esc(selectedConnection)}</h2><p class="muted spaced">New letters will stop. Unsent drafts stay private. Blocking is separate and also hides public content.</p><p id="dm-request-error" class="error" role="alert"></p><button class="primary spaced" data-a="connection-remove-confirm">Remove connection</button><button class="secondary spaced" data-a="close">Cancel</button>`);
}
actions['connection-remove']=removeConnection;
actions['connection-remove-confirm']=()=>updateRequest('connected','removed');
// A local introduction draft survives Back and failed persistence.
root.addEventListener('input',e=>{
 if(e.target.id==='dm-request-intro'){
  state.introductionDrafts={...state.introductionDrafts,[selectedConnection]:e.target.value};save();
 }
});

// Pure planning model. Never claims server acceptance or publishes a message.
(function(scope){
 const MINUTE=60000,HOUR=3600000;
 const formatters=new Map();
 function parts(at,zone){
  if(!formatters.has(zone))formatters.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));
  return Object.fromEntries(formatters.get(zone).formatToParts(at).filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));
 }
 function validZone(zone){try{parts(0,zone);return !!zone}catch{return false}}
 function nextMorning(now,zone){
  const local=parts(now,zone),tomorrow=new Date(Date.UTC(local.year,local.month-1,local.day+1));
  const target=Date.UTC(tomorrow.getUTCFullYear(),tomorrow.getUTCMonth(),tomorrow.getUTCDate(),9);
  // Scan the wall-time window: first occurrence wins in an overlap; a gap moves forward.
  for(let at=target-16*HOUR;at<=target+16*HOUR;at+=MINUTE){const p=parts(at,zone),wall=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute);if(wall>=target)return at;}
  throw Error('time-unavailable');
 }
 function batArrival(now,zone){
  let at=now,remaining=2*HOUR;
  for(let n=0;n<3*24*60&&remaining>0;n++){
   const p=parts(at,zone),step=Math.min(MINUTE-(at%MINUTE),remaining);
   if(p.hour>=18||p.hour<6)remaining-=step;
   at+=step;
  }
  if(remaining)throw Error('time-unavailable');return at;
 }
 function distance(a,b){
  if(![a?.lat,a?.lon,b?.lat,b?.lon].every(Number.isFinite)||[a,b].some(p=>Math.abs(p.lat)>90||Math.abs(p.lon)>180))throw Error('city-required');
  const r=Math.PI/180,dlat=(b.lat-a.lat)*r,dlon=(b.lon-a.lon)*r;
  return 6371*2*Math.asin(Math.min(1,Math.sqrt(Math.sin(dlat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dlon/2)**2)));
 }
 function plan({carrier,now=Date.now(),senderZone,recipientZone,from,to}){
  if(!Number.isFinite(now)||!Number.isInteger(carrier)||carrier<0||carrier>4)throw Error('invalid-plan');
  let arrivalAt,unlockAt,km;
  if(carrier===0){km=distance(from,to);arrivalAt=now+Math.ceil(Math.min(12,2+km/500)*60)*MINUTE;}
  if(carrier===1){if(!validZone(senderZone))throw Error('sender-zone-required');arrivalAt=batArrival(now,senderZone);}
  if(carrier===2){if(!validZone(recipientZone))throw Error('recipient-zone-required');arrivalAt=nextMorning(now,recipientZone);}
  if(carrier===3){arrivalAt=now;unlockAt=now+6*HOUR;}
  if(carrier===4)return {carrier,cost:0,requiresReview:true,windowHours:24,estimated:true};
  return {carrier,cost:carrier<2?10:0,arrivalAt,unlockAt:unlockAt??null,km:km??null,senderZone:senderZone||null,recipientZone:recipientZone||null,plannedAt:now,estimated:true};
 }
 function reveal(text,start,now){
  const chars=Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text),x=>x.segment);
  const progress=Math.max(0,Math.min(1,(now-start)/(6*HOUR)));
  return {text:chars.slice(0,Math.floor(chars.length*progress)).join(''),complete:progress===1,progress};
 }
 const api={plan,reveal,distance,parts};if(typeof module!=='undefined')module.exports=api;else scope.DoemetDelivery=api;
})(globalThis);

// Local planning and reliable local actions. External delivery remains unavailable.
const deliveryCities=[
 {id:'tokyo',name:'Tokyo',lat:35.68,lon:139.69,zone:'Asia/Tokyo'},
 {id:'london',name:'London',lat:51.51,lon:-.13,zone:'Europe/London'},
 {id:'paris',name:'Paris',lat:48.86,lon:2.35,zone:'Europe/Paris'},
 {id:'new-york',name:'New York',lat:40.71,lon:-74.01,zone:'America/New_York'},
 {id:'dubai',name:'Dubai',lat:25.20,lon:55.27,zone:'Asia/Dubai'},
 {id:'sydney',name:'Sydney',lat:-33.87,lon:151.21,zone:'Australia/Sydney'}
];
const recipientDelivery={June:'tokyo',Luna:'london',Elliot:'london',Moss:'paris'};
const deliveryZones=Intl.supportedValuesOf?Intl.supportedValuesOf('timeZone'):deliveryCities.map(c=>c.zone);
let pendingDeliveryPlan=null,activeOutgoingId=null,queueBusy=false;
function deliveryDate(at,zone){return new Intl.DateTimeFormat(appLanguage(),{timeZone:zone||'UTC',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(at);}
function currentPlan(){
 const name=root.querySelector('#dm-to')?.value.split(' · ')[0];
 const to=deliveryCities.find(c=>c.id===recipientDelivery[name]);
 const from=deliveryCities.find(c=>c.id===state.deliveryPreferences?.city);
 return DoemetDelivery.plan({carrier:state.carrier,from,to,senderZone:state.deliveryPreferences?.zone,recipientZone:to?.zone});
}
function planText(plan){return plan.requiresReview?'Within 24 hours after review':deliveryDate(plan.unlockAt||plan.arrivalAt,plan.recipientZone||plan.senderZone||'UTC');}
function updatePlanHint(){
 const hint=root.querySelector('#dm-plan-hint');if(!hint)return;
 try{hint.textContent=planText(currentPlan())}catch{hint.textContent='';}
 applyLanguage();
}
const composeWithoutPlanning=compose;
compose=function(fromRoom=false){
 composeWithoutPlanning(fromRoom);pendingDeliveryPlan=null;
 const controls=root.querySelector('.send-methods');if(!controls)return;
 const p=state.deliveryPreferences||{};
 const label=state.carrier===0?'Your city':'Your time zone';
 const options=state.carrier===0?deliveryCities.map(c=>[c.id,c.name]):deliveryZones.map(z=>[z,z.replaceAll('_',' ')]);
 const field=state.carrier===0?'city':'zone';
 const form=document.createElement('div');form.className='delivery-settings';
 form.innerHTML=`${state.carrier<2?`<label for="dm-delivery-choice">${label}</label><div class="select-wrap"><select id="dm-delivery-choice" data-delivery-field="${field}"><option value="">Choose</option>${options.map(([v,t])=>`<option value="${v}" ${p[field]===v?'selected':''}>${esc(t)}</option>`).join('')}</select>${ico('chevron-down')}</div>`:''}<p class="form-hint" id="dm-plan-hint" aria-live="polite"></p>`;
 (overlay.querySelector('#dm-messenger-rules')||controls).after(form);updatePlanHint();icons();
};
root.addEventListener('change',e=>{
 if(e.target.id!=='dm-delivery-choice')return;
 state.deliveryPreferences={...state.deliveryPreferences,[e.target.dataset.deliveryField]:e.target.value};save();updatePlanHint();
});
const paidSendWithoutPlan=messengerPayment;
messengerPayment=function(selecting=false){
 paidSendWithoutPlan(selecting);
 const summary=root.querySelector('#dm-payment .payment-summary');if(!summary)return;
 let arrival;try{arrival=planText(currentPlan())}catch{arrival='Choose your delivery details first.';}
 summary.insertAdjacentHTML('beforeend',paymentRow('Estimated arrival',esc(arrival)));applyLanguage();
};
const reviewedLetters=new Map();
function reviewedLetterView(message){
 const model={...message,photo:message.photo?photos[message.photo]||'':''};
 sheet('Review letter',`<div class="paid-letter-heading"><h2>To ${esc(message.to.split(' · ')[0])}</h2><p>${esc(planText(message.delivery))}</p></div><div class="received-card-stage">${paidMessageCard(model,false)}</div><p id="dm-review-error" class="error" role="alert"></p><button class="primary" data-a="confirm-reviewed-letter">${message.carrier<2?`<span>Send</span> ${diamondPrice(messengerDiamonds,true)}`:'Send'}</button>`);
 reviewedLetters.set(message.id,message);if(reviewedLetters.size>24)reviewedLetters.delete(reviewedLetters.keys().next().value);overlay.dataset.reviewedLetterId=message.id;applyLanguage();
}
actions.send=()=>{
 if(photoBusy||slowSending)return;
 const input=root.querySelector('#dm-message'),key=overlay.dataset.messageKey;
 const photo=state.carrier===4?state.bottlePhotoDrafts?.[overlay.dataset.messageTarget]:state.slowMediaDrafts?.[key]?.photo;
 if(!input?.value.trim()&&!photo){root.querySelector('#dm-error').textContent='Add a message or a photo.';return;}
 if(input.value.length>carriers[state.carrier].max){root.querySelector('#dm-error').textContent='Too long for this messenger. Your draft is kept.';return;}
 if(checkTextField('#dm-message','dm-error')||requireConnection())return;
 if(state.carrier===4)return reviewPublicBottle();
 try{pendingDeliveryPlan=currentPlan()}catch{root.querySelector('#dm-error').textContent='Choose your delivery details first.';root.querySelector('#dm-delivery-choice')?.focus();return;}
 reviewedLetterView(slowMessageSnapshot());
};
actions['confirm-reviewed-letter']=()=>{
 const message=reviewedLetters.get(overlay.dataset.reviewedLetterId);if(!message||slowSending)return;
 if(connectionStatus(message.to.split(' · ')[0])!=='connected'){root.querySelector('#dm-review-error').textContent='Connect before sending a letter.';return;}
 if(message.paper!=='classic')return paperPayment();
 if(message.carrier<2)return showPayment({stage:'shortfall',title:'Not enough diamonds',description:'',art:'',rows:paymentRow('Needed',diamondPrice(messengerDiamonds,true))+paymentRow('Balance',demoBalance.toLocaleString(appLanguage())),primary:'Get diamonds',next:d=>{d.close();pendingView=snapshotView();walletView();}});
 return queueSlowMessage(message);
};
// Legacy callers share the single review route; no separate preview is exposed.
actions['slow-preview']=actions.send;

function outgoingDetail(id){
 const m=state.sent.find(x=>x.id===id);if(!m)return actions['sent-list']();activeOutgoingId=id;
 const model={sender:m.author||m.sender||state.name,recipient:m.to,paper:m.paper||'classic',text:m.text,photo:m.photo?photos[m.photo]||'':'',carrier:m.carrier};
 sheet(m.carrier===4?'Your public bottle':'Your travelling letter',`<div class="detail-meta outgoing-meta">${mascot(m.carrier,44)}<div class="grow"><h3>${m.carrier===4?'Public topic':'To '+esc(m.to.split(' · ')[0])}</h3><p>Pending</p></div></div><div class="received-card-stage">${paidMessageCard(model,false)}</div>${m.delivery?`<p class="form-hint">${esc(planText(m.delivery))}</p>`:''}<button class="secondary spaced" data-a="outgoing-cancel">Cancel journey</button>`);
 const tools=overlay.querySelector('.paid-read-tools');if(tools)overlay.querySelector('.outgoing-meta').append(tools);

}
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-sent]');if(!b)return;
 const m=state.sent[Number(b.dataset.sent)];if(!m)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!m.id){m.id=crypto.randomUUID();save();}pendingView=snapshotView();outgoingDetail(m.id);
},true);
actions['outgoing-photo']=()=>{const m=state.sent.find(x=>x.id===activeOutgoingId);if(m?.photo)sheet('Photo',`<img class="photo-full" style="height:auto" src="${photos[m.photo]}" alt="Your selected photo">`);};
actions['outgoing-cancel']=async()=>{
 if(queueBusy)return;overlay.querySelector('#dm-payment[open][data-stage="message-actions"]')?.close();const m=state.sent.find(x=>x.id===activeOutgoingId);if(!m)return;
 const before=JSON.parse(JSON.stringify(state)),key=draftKey(m.to,m.carrier===4),controls=[...overlay.querySelectorAll('button')];queueBusy=true;controls.forEach(b=>b.disabled=true);
 try{
 state.sent=state.sent.filter(x=>x.id!==m.id);
 if(messageDrafts()[key])state.cancelledLetters=[...(state.cancelledLetters||[]),{...m,cancelledAt:Date.now()}];
 else{state.messageDrafts={...state.messageDrafts,[key]:{text:m.text,target:m.to,carrier:m.carrier,hasPhoto:!!m.photo,hasSticker:!!m.sticker,updatedAt:Date.now()}};state.stationeryDrafts={...state.stationeryDrafts,[key]:m.paper||'classic'};if(m.carrier===4)state.bottlePhotoDrafts={...state.bottlePhotoDrafts,[m.to]:m.photo};else state.slowMediaDrafts={...state.slowMediaDrafts,[key]:{photo:m.photo,sticker:m.sticker}};}
 await persistSafety();state.page='letters';state.tab=m.carrier===4?'Bottles':'Travelling';render();toast('Cancelled. Draft kept.');
 }catch{state=before;toast('Could not cancel. Try again.');}
 finally{queueBusy=false;controls.forEach(b=>b.disabled=false);}
};
// The local sample uses elapsed time; no accelerated reveal is presented as delivery.
actions.whisper=()=>{
 if(connectionStatus('Elliot')!=='connected')return connectionDetail('Elliot');
 if(!state.localWhisperStartedAt){state.localWhisperStartedAt=Date.now();save();}
 const r=DoemetDelivery.reveal(whisperWords.join(' '),state.localWhisperStartedAt,Date.now());
 sheet('Elliot’s whisper',`<div class="center">${mascot(3,64)}<h2>A little at a time</h2></div><div class="paper" id="dm-whisper">${esc(r.text||'The first words will appear soon.')}</div><p class="form-hint">${esc(deliveryDate(state.localWhisperStartedAt+6*3600000,'UTC'))}</p><button class="secondary spaced" data-a="reveal" ${r.complete?'disabled':''}>${r.complete?'Fully revealed':'Refresh'}</button>`);
};
actions.reveal=actions.whisper;
for(const name of ['outgoing-photo'])forwardActions.add(name);

// In-memory design model, not StoreKit verification or an authoritative balance.
(function(scope){
 function create(balance=0){if(!Number.isSafeInteger(balance)||balance<0)throw Error('invalid-balance');return {balance,operations:{},entitlements:[]};}
 function apply(wallet,op){
  if(!op.id)throw Error('missing-id');const fingerprint=JSON.stringify(op);
  if(wallet.operations[op.id]){if(wallet.operations[op.id].fingerprint!==fingerprint)throw Error('id-conflict');return wallet;}
  const next=structuredClone(wallet);let amount=op.amount;
  if(op.kind==='credit'){if(!Number.isSafeInteger(amount)||amount<=0)throw Error('invalid-amount');next.balance+=amount;}
  else if(op.kind==='paper'||op.kind==='send'){
   amount=op.kind==='paper'?200:10;
   if(op.kind==='paper'&&next.entitlements.includes('paper-v1'))return wallet;
   if(next.balance<amount)throw Error('insufficient');next.balance-=amount;
   if(op.kind==='paper')next.entitlements.push('paper-v1');
  }else if(op.kind==='refund'){
   const original=next.operations[op.original];if(!original||original.kind!=='send')throw Error('not-refundable');
   if(Object.values(next.operations).some(x=>x.kind==='refund'&&x.original===op.original))return wallet;
   amount=original.amount;next.balance+=amount;
  }else throw Error('invalid-operation');
  if(!Number.isSafeInteger(next.balance))throw Error('balance-overflow');
  next.operations[op.id]={...op,amount,fingerprint,balanceAfter:next.balance,createdAt:op.createdAt??Date.now()};return next;
 }
 const api={create,apply};if(typeof module!=='undefined')module.exports=api;else scope.DoemetCommerce=api;
})(globalThis);

// Explicit artboard fixtures. Accessible only via doemet:design-state; never saved to account state.
let designWallet=null,designState=null,designDraft='I love quiet walks and good books.',designEmail='',designSendAttempt=1;
const stateScenes={
 'purchase-confirm':{title:'Buy diamonds',heading:'330 diamonds',body:'$2.99 USD',rows:[['Balance','0 diamonds'],['After purchase','330 diamonds']],buttons:[['Confirm purchase','purchase-pending'],['Cancel','wallet-empty']]},
 'wallet-empty':{title:'Wallet',heading:'0 diamonds',body:'Choose a diamond pack.',buttons:[['330 diamonds · $2.99','purchase-confirm']]},
 'purchase-pending':{title:'Wallet',heading:'Awaiting approval',body:'Your payment is pending. You can leave this page and check again later.',buttons:[['Check status','purchase-success'],['Back to wallet','wallet-pending']]},
 'wallet-pending':{title:'Wallet',heading:'0 diamonds',body:'One purchase is pending. No diamonds have been added.',buttons:[['Check purchase','purchase-pending']]},
 'purchase-failed':{title:'Wallet',heading:'Purchase unsuccessful',body:'No payment was taken. Your draft is kept.',buttons:[['Try again','purchase-confirm'],['Cancel','wallet-empty']]},
 'purchase-success':{title:'Wallet',heading:'Diamonds added',body:'Return to your letter when you are ready.',wallet:true,buttons:[['Continue','paper-confirm']]},
 'paper-confirm':{title:'Letter paper',heading:'Unlock all 3 papers',body:'Moonlit post, Ocean letter and Snowy window.',rows:[['Cost','200 diamonds'],['Use','Unlimited reuse · sending fees separate']],wallet:true,buttons:[['Unlock','paper-owned'],['Cancel','paper-free']]},
 'paper-shortfall':{title:'Letter paper',heading:'Not enough diamonds',body:'Your paper choice and message are kept.',rows:[['Cost','200 diamonds'],['Balance','0 diamonds'],['Still needed','200 diamonds']],buttons:[['330 diamonds · $2.99','purchase-confirm'],['Use Classic · Free','paper-free']]},
 'paper-owned':{title:'Letter paper',heading:'Moonlit post',body:'Owned · all 3 themes',paper:true,wallet:true,buttons:[['Use paper','send-review'],['Choose Classic','paper-free']]},
 'paper-free':{title:'Letter paper',heading:'Classic',body:'Free to use',buttons:[['Use Classic','send-review']]},
 'send-review':{title:'Review letter',heading:'To June',body:'Pigeon · Tokyo to London',rows:[['Cost','10 diamonds'],['Paper','No additional charge'],['Estimated arrival','24 Nov, 09:00 · Europe/London']],wallet:true,buttons:[['Confirm · 10 diamonds','send-queued'],['Keep editing','message-draft']]},
 'message-draft':{title:'Say hello',heading:'To June',body:'Your words and photo are kept.',editor:true,buttons:[['Review letter','send-review']]},
 'send-queued':{title:'Your letter',heading:'On the way',body:'Your letter is scheduled. Closing the app does not change its arrival.',wallet:true,buttons:[['Cancel delivery','send-cancel'],['Back to letters','letters-queued']]},
 'letters-queued':{title:'Letters',heading:'Travelling',body:'To June · Pigeon',buttons:[['View letter','send-queued']]},
 'send-cancel':{title:'Cancel delivery',heading:'Cancel this letter?',body:'Your words return to Drafts. The sending fee returns to your wallet.',rows:[['Return','10 diamonds']],buttons:[['Cancel and return · 10 diamonds','send-cancelled'],['Keep travelling','send-queued']]},
 'send-cancelled':{title:'Your letter',heading:'Cancelled',body:'10 diamonds returned once. Your words and photo are in Drafts.',wallet:true,buttons:[['Open draft','message-draft']]},
 'send-failed':{title:'Your letter',heading:'Delivery unsuccessful',body:'10 diamonds returned. Your draft is kept. Review a new arrival before retrying.',wallet:true,buttons:[['Review and retry','send-review'],['Open draft','message-draft']]},
 'send-unknown':{title:'Your letter',heading:'Checking delivery',body:'The connection was interrupted. We are checking the original request before allowing another send.',buttons:[['Check status','send-queued'],['Back to letters','letters-queued']]},
 'delivered':{title:'Your letter',heading:'Delivered to June',body:'A little sunshine from my side of the world.',photo:true,buttons:[['Recall letter','recall-confirm'],['Copy','copy-done']]},
 'recall-confirm':{title:'Recall letter',heading:'Recall this letter?',body:'Available for 10 minutes after delivery. Saved copies and screenshots cannot be removed. The sending fee is not returned.',buttons:[['Recall','recalled'],['Keep letter','delivered']]},
 'recalled':{title:'Your letter',heading:'Letter recalled',body:'This letter is no longer available to open.',buttons:[['Back to letters','letters-empty']]},
 'recall-expired':{title:'Your letter',heading:'Recall window ended',body:'This letter was delivered more than 10 minutes ago.',buttons:[['Back to letter','delivered-readonly']]},
 'delivered-readonly':{title:'Your letter',heading:'Delivered to June',body:'A little sunshine from my side of the world.',photo:true,buttons:[['Copy','copy-done']]},
 'copy-done':{title:'Your letter',heading:'Text selected',body:'Use your device’s Copy action to copy the selected words.',selectText:true,buttons:[['Back','delivered-readonly']]},
 'letters-empty':{title:'Letters',heading:'A little room for words',body:'Letters from your pen pals will appear here.',buttons:[['Write a letter','message-draft']]},
 'upload-reading':{title:'Say hello',heading:'Preparing your photo',body:'Your message is kept while the photo is prepared.',progress:45,buttons:[['Cancel photo','message-draft']]},
 'upload-failed':{title:'Say hello',heading:'Photo could not upload',body:'Your message and selected photo are kept.',buttons:[['Retry photo','upload-ready'],['Remove photo','message-draft']]},
 'upload-ready':{title:'Say hello',heading:'Photo ready',body:'Review it before sending.',photo:true,buttons:[['Review message','send-review'],['Remove photo','message-draft']]},
 'bottle-review':{title:'Public bottle',heading:'Public, and signed',body:'By River · Nature & wandering. Anyone browsing this topic can see this post.',photo:true,buttons:[['Publish bottle · Free','bottle-reviewing'],['Keep editing','message-draft']]},
 'bottle-reviewing':{title:'Your bottle',heading:'Under review',body:'Your bottle is not public yet. No one has been paired with you.',buttons:[['Check status','bottle-published'],['Cancel','message-draft']]},
 'bottle-delayed':{title:'Your bottle',heading:'Publication delayed',body:'Your bottle has not been published. Your words and photo are kept.',buttons:[['Check status','bottle-reviewing'],['Cancel','message-draft']]},
 'bottle-published':{title:'Your bottle',heading:'Published',body:'By River · Nature & wandering',photo:true,buttons:[['Delete public bottle','bottle-delete'],['My bottles','bottle-published']]},
 'bottle-delete':{title:'Delete bottle',heading:'Delete your public bottle?',body:'It will disappear from the topic shelf. Copies already saved by others cannot be removed.',buttons:[['Delete','bottle-empty'],['Keep bottle','bottle-published']]},
 'bottle-empty':{title:'My bottles',heading:'No public bottles yet',body:'Share a signed thought on a topic you enjoy.',buttons:[['Write a bottle','bottle-review']]},
 'request-expired':{title:'Profile',heading:'Luna',body:'This request expired after 7 days.',buttons:[['Introduce yourself','request-form']]},
 'request-form':{title:'Connection request',heading:'To Luna',body:'Say what you have in common.',editor:true,buttons:[['Send request','request-pending'],['Cancel','request-expired']]},
 'request-pending':{title:'Profile',heading:'Request pending',body:'Waiting for Luna to accept. Letters stay closed until you both agree.',buttons:[['Cancel request','request-cooldown']]},
 'request-cooldown':{title:'Profile',heading:'Request cancelled',body:'You can send a new request after 24 hours. Your introduction is kept.',buttons:[['Back to profile','request-cooldown']]},
 'request-limit':{title:'Connection request',heading:'Take a little pause',body:'You have reached today’s limit of 10 requests. Your introduction is kept.',buttons:[['Keep editing','request-form']]},
 'request-failed':{title:'Connection request',heading:'Request not sent',body:'Your introduction is kept.',buttons:[['Retry','request-pending'],['Keep editing','request-form']]},
 'report-submitted':{title:'Your report',heading:'Report received',body:'Reference DM-2401 · You can check the status here.',buttons:[['Check status','report-reviewing'],['Back','report-submitted']]},
 'report-reviewing':{title:'Your report',heading:'Under review',body:'We are reviewing the reported content. Your report is private.',buttons:[['Check status','report-resolved']]},
 'report-resolved':{title:'Your report',heading:'Review complete',body:'The reported content was removed for violating community guidelines.',buttons:[['Appeal a decision','appeal-form'],['Done','report-submitted']]},
 'report-failed':{title:'Report content',heading:'Report not sent',body:'Your report details are kept. You can retry or contact support.',buttons:[['Retry','report-submitted'],['Contact support','support-state']]},
 'appeal-form':{title:'Appeal',heading:'Tell us what we missed',body:'Only include details relevant to this decision.',editor:true,buttons:[['Submit appeal','appeal-received']]},
 'appeal-received':{title:'Appeal',heading:'Appeal received',body:'You will receive an update when the review is complete.',buttons:[['Back to report','report-reviewing']]},
 'support-state':{title:'Support',heading:'doemet@gmail.com',body:'Contact us about safety, payments or your account.',buttons:[['Back','report-failed']]},
 'live-permission':{title:'Go live',heading:'Camera and microphone',body:'Used only to share your live video and audio. You control when broadcasting begins.',buttons:[['Continue','live-ready'],['Not now','live-ended']]},
 'live-denied':{title:'Go live',heading:'Camera access is off',body:'Allow camera and microphone access in your device settings, then try again.',buttons:[['Try again','live-ready'],['Cancel','live-ended']]},
 'live-ready':{title:'Go live',heading:'Ready when you are',body:'Your camera check is private until you start.',live:true,buttons:[['Start live','live-connecting'],['Cancel','live-ended']]},
 'live-connecting':{title:'Live',heading:'Connecting',body:'Preparing your broadcast. You can cancel before going live.',buttons:[['Check status','live-active'],['Cancel','live-ready']]},
 'live-active':{title:'Live',heading:'Winter walk',body:'Hosted by River',live:true,buttons:[['Manage viewers','live-manage'],['End live','live-end-confirm']]},
 'live-reconnecting':{title:'Live',heading:'Reconnecting',body:'Your connection is weak. We are trying to restore your broadcast.',buttons:[['Retry','live-active'],['End live','live-ended']]},
 'live-manage':{title:'Viewers',heading:'June',body:'Keep your broadcast welcoming.',buttons:[['Mute viewer','live-muted'],['Remove viewer','live-removed'],['Back to live','live-active']]},
 'live-muted':{title:'Viewers',heading:'Viewer muted',body:'June can watch but cannot send new comments.',buttons:[['Unmute','live-manage'],['Back to live','live-active']]},
 'live-removed':{title:'Viewers',heading:'Viewer removed',body:'June cannot rejoin this broadcast.',buttons:[['Back to live','live-active']]},
 'live-end-confirm':{title:'End live',heading:'End this broadcast?',body:'Viewers will see that your broadcast has ended.',buttons:[['End live','live-ended'],['Keep broadcasting','live-active']]},
 'live-ended':{title:'Live',heading:'Broadcast ended',body:'Thank you for sharing a moment.',buttons:[['Set up another live','live-ready']]},
 'logout-confirm':{title:'Sign out',heading:'Sign out of Doemet?',body:'Your account, balance and letters stay with your account.',buttons:[['Sign out','signed-out'],['Cancel','account-settings']]},
 'signed-out':{title:'Welcome',heading:'A little closer',body:'Sign in to return to your letters.',buttons:[['Continue with Apple','login-loading'],['Continue with email','login-form']]},
 'login-form':{title:'Email sign-in',heading:'Welcome back',body:'Enter your email to receive a verification code.',email:true,buttons:[['Continue','login-code'],['Back','signed-out']]},
 'login-code':{title:'Check your email',heading:'Enter your code',body:'Use the verification code sent to your email.',code:true,buttons:[['Verify','account-settings'],['Resend code','login-code'],['Change email','login-form']]},
 'login-loading':{title:'Sign in',heading:'Signing in',body:'Waiting for the sign-in provider.',buttons:[['Check status','account-settings'],['Cancel','signed-out']]},
 'login-failed':{title:'Sign in',heading:'Sign-in unavailable',body:'Your account has not changed. Try again.',buttons:[['Retry','signed-out']]},
 'account-settings':{title:'Settings',heading:'Account',body:'Manage your account and privacy.',buttons:[['Sign out','logout-confirm'],['Delete account','delete-confirm']]},
 'delete-confirm':{title:'Delete account',heading:'Delete your account?',body:'Your profile, connections and content will be removed. Your balance and paper access will be lost. Deletion is not blocked by an unused balance.',buttons:[['Continue','delete-verify'],['Keep account','account-settings']]},
 'delete-verify':{title:'Confirm your identity',heading:'Verify it is you',body:'Reauthenticate before permanently deleting your account.',buttons:[['Verify and delete','delete-pending'],['Cancel','account-settings']]},
 'delete-pending':{title:'Delete account',heading:'Deletion requested',body:'Your account is hidden while deletion is processed. Required records may be retained as explained in Privacy.',buttons:[['Check status','delete-complete']]},
 'delete-complete':{title:'Account deleted',heading:'Your account is closed',body:'You have been signed out.',buttons:[['Back to welcome','signed-out']]},
 'delete-failed':{title:'Delete account',heading:'Deletion not completed',body:'Your account has not been deleted. Retry or contact support.',buttons:[['Retry','delete-verify'],['Keep account','account-settings']]}
};
function scenePrice(text){
 const match=text.match(/(\d+) diamonds/);if(!match)return esc(text);
 return `<span>${esc(text.slice(0,match.index).replace(/\s*[·•]\s*$/,'').trim())}</span>${diamondPrice(Number(match[1]),true)}<span>${esc(text.slice(match.index+match[0].length))}</span>`;
}
function renderDesignState(id){
 const c=stateScenes[id];if(!c)return;
 designState=id;
 if(id==='purchase-success')designWallet=DoemetCommerce.apply(designWallet,{id:'fixture-purchase',kind:'credit',amount:designPurchasePack.amount});
 if(id==='paper-owned')designWallet=DoemetCommerce.apply(designWallet,{id:'fixture-paper',kind:'paper'});
 if(id==='send-queued'&&!designWallet.operations['fixture-send-'+designSendAttempt])designWallet=DoemetCommerce.apply(designWallet,{id:'fixture-send-'+designSendAttempt,kind:'send'});
 if(['send-cancelled','send-failed'].includes(id)&&designWallet.operations['fixture-send-'+designSendAttempt])designWallet=DoemetCommerce.apply(designWallet,{id:'fixture-refund-'+designSendAttempt,kind:'refund',original:'fixture-send-'+designSendAttempt});
 if(['live-active','live-reconnecting'].includes(id)){
 sheet('Live room',`<div class="room-immersive video"><img class="scene" src="${photos[12]}" alt="Broadcast composition"><div class="room-info">${personAvatar(state.name,photos[state.avatarId]||photos[12],true)}<div class="room-identity"><h3>${esc(state.name)}</h3><p>${id==='live-active'?'Live':'Reconnecting'}</p></div></div><div class="room-footer"><div class="state-buttons">${c.buttons.map(([label,next],i)=>`<button class="${i?'secondary':'primary'}" data-design-next="${next}">${label}</button>`).join('')}</div></div></div>`);return;
 }
 sheet(c.title,`<div class="safety-intro">${['live','login','delete','request','report','upload','appeal'].some(k=>id.startsWith(k))?'':(['paper','purchase','wallet'].some(k=>id.startsWith(k))?diamondArt():'')}<h1>${c.heading}</h1><p>${c.body}</p></div>${c.live?`<div class="state-live"><img src="${photos[12]}" alt="Broadcast composition"><span class="badge">${id==='live-active'?'Live':'Camera check'}</span></div>`:''}${c.photo?`<img class="bottle-photo-review" src="${photos[5]}" alt="Photo attachment">`:''}${c.paper?`<div class="paper-preview state-paper-preview" style="background-image:url('${commerceAssets.moonlit}')"><div class="paper-preview-text">A little note, just for you.</div></div>`:''}${c.rows?`<dl class="payment-summary">${c.rows.map(([k,v])=>paymentRow(k,k==='Estimated arrival'?`<bdi>${esc(deliveryDate(Date.UTC(2026,10,24,9),'Europe/London'))}</bdi>`:scenePrice(v))).join('')}</dl>`:''}${c.wallet?`<p class="center"><span>Balance</span> · ${diamondPrice(designWallet.balance)}</p>`:''}${c.editor?`<label for="state-words">Your words</label><textarea id="state-words" maxlength="240" placeholder="${id==='request-form'?'Hi! I’m … I also enjoy …':'Start with a little hello…'}">${esc(designDraft)}</textarea>`:''}${c.email?`<label for="state-email">Email</label><input id="state-email" type="email" placeholder="you@example.com" autocomplete="email" value="${esc(designEmail)}">`:''}${c.code?'<label for="state-code">Verification code</label><input id="state-code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="6-digit code" aria-describedby="state-error">':''}${c.progress?`<progress max="100" value="${c.progress}" aria-label="Photo preparation"></progress><p class="form-hint">${c.progress}%</p>`:''}${c.selectText?'<textarea readonly>A little sunshine from my side of the world.</textarea>':''}<p class="error" id="state-error" role="alert"></p><div class="state-buttons">${c.buttons.map(([text,next],i)=>`<button class="${i?'secondary':'primary'}" data-design-next="${next}">${scenePrice(text)}</button>`).join('')}</div>`);
 if(c.selectText)overlay.querySelector('textarea').select();
 if(c.wallet||c.rows)applyLanguage();
}
root.addEventListener('doemet:design-state',e=>{
 if(!stateScenes[e.detail])return;
 designPurchaseAttempt=1;designPurchasePack=diamondPacks[1];designSendAttempt=1;designDraft=e.detail==='request-form'?'':e.detail==='request-pending'?'Hi Luna! We both enjoy photography. What do you like to capture?':'A little sunshine from my side of the world. What made you smile today?';designEmail='';
 designWallet=DoemetCommerce.create(['wallet-pending','wallet-empty','paper-shortfall','purchase-confirm','purchase-success','purchase-pending','purchase-failed'].includes(e.detail)?0:330);
 if(['send-cancelled','send-failed'].includes(e.detail))designWallet=DoemetCommerce.apply(designWallet,{id:'fixture-send-'+designSendAttempt,kind:'send'});
 resetViewHistory();renderDesignState(e.detail);
});
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-design-next]');if(!b)return;
 if(root.querySelector('#state-email')&&!root.querySelector('#state-email').checkValidity()||root.querySelector('#state-email')&&!root.querySelector('#state-email').value){root.querySelector('#state-error').textContent='Enter a valid email address.';return;}
 if(root.querySelector('#state-code')&&!/^\d{6}$/.test(root.querySelector('#state-code').value)&&b.dataset.designNext==='account-settings'){root.querySelector('#state-error').textContent='Enter the 6-digit code.';return;}
 if(b.classList.contains('primary')&&!b.closest('[data-state-feedback]')&&root.querySelector('#state-words')&&!root.querySelector('#state-words').value.trim()){root.querySelector('#state-error').textContent='Add a few words first.';return;}
 if(root.querySelector('#state-words'))designDraft=root.querySelector('#state-words').value;
 if(root.querySelector('#state-email'))designEmail=root.querySelector('#state-email').value;
 if((b.dataset.designNext==='send-review'||b.dataset.designNext.startsWith('paper-preview-'))&&designWallet.operations['fixture-refund-'+designSendAttempt])designSendAttempt++;
 try{renderDesignState(b.dataset.designNext)}catch(error){root.querySelector('#state-error').textContent=error.message==='insufficient'?'Not enough diamonds.':'Could not complete this step.';}
});

// Post-purchase design fixtures share the same assets and price model; no account storage is written.
let designPhoto='',designRecipient='June',flipGuideSeen=false,designRequestIntro='';
let designPaper='classic',designGalleryPaper='moonlit',designCarrier=0,designLetter=null,paidFixtureEntryId=null;
const paperFixtureIds=[];
for(const theme of ['moonlit','ocean','winter'])for(const stage of ['applied','preview','received'])paperFixtureIds.push('paper-'+stage+'-'+theme);
paperFixtureIds.push('paper-collection-owned','paper-applied-classic','paper-selection-failed','paper-sync-failed','paper-whisper-locked','paper-bottle-published','paid-pigeon-journey','paid-bat-journey','paid-wallet-used');
for(const id of paperFixtureIds)stateScenes[id]={title:'Letter paper',buttons:[]};
stateScenes['paper-owned'].buttons=[['Use paper','paper-applied-moonlit'],['View collection','paper-collection-owned']];
stateScenes['paper-free'].buttons=[['Use Classic','paper-applied-classic'],['Choose a paper','paper-confirm']];
function ensureDesignPaperOwned(){designWallet=DoemetCommerce.apply(designWallet,{id:'fixture-paper',kind:'paper'});}
function fixturePaperStyle(id){return id==='classic'?'':` style="background-image:url('${commerceAssets[id]}')"`;}
function fixturePaperSurface(id,words,editable=false,kind='letter'){return `<div data-paper-theme="${id}" class="paper received-paper paid-message-body ${id==='classic'?'is-classic':''}"${id==='classic'?'':` style="--received-art:url('${commerceAssets[id]}')"`}>${editable?`<label class="sr-only" for="state-words">${kind==='note'?'Note text':'Letter text'}</label><textarea id="state-words" maxlength="${designCarrier===1?280:500}" dir="auto" placeholder="Start with a hello…">${esc(words)}</textarea>`:`<p data-no-i18n dir="auto" tabindex="0" role="region" aria-label="${kind==='note'?'Note text':'Letter text'}">${esc(words)}</p>`}</div>`;}
function paidFlipButton(kind='letter'){return `<button class="textbtn paid-flip-toggle" data-paid-flip aria-label="${kind==='note'?'Read note':'Read letter'}" aria-pressed="false">${ico('rotate-cw')}<span>${kind==='note'?'Read note':'Read letter'}</span></button>`;}
function paidPhotoMarkup(photo,editable=false,kind='letter'){return editable?`<div class="paid-photo-tools"><label class="secondary paid-photo-pick" for="paid-photo-input" aria-label="${photo?'Change photo':'Add photo'}">${ico('image')} <span>${photo?'Photo':'Add photo'}</span></label><input id="paid-photo-input" type="file" accept="image/jpeg,image/png,image/webp" hidden>${photo?`<button class="iconbtn" data-paid-photo-remove aria-label="Remove photo">${ico('trash-2')}</button>${paidFlipButton(kind)}`:''}</div>`:photo?`<div class="paid-photo-tools paid-read-tools">${paidFlipButton(kind)}</div>`:'';}
function paidLetterSnapshot(){return {sender:'River',senderAvatar:photos[12],recipient:designRecipient,paper:designPaper,text:designDraft,photo:designPhoto,carrier:designCarrier};}
function paidMessageCard(m,editable=false,face='photo'){
 const kind=m.carrier===4?'note':'letter';
 if(!m.photo)return paidPhotoMarkup('',editable,kind)+fixturePaperSurface(m.paper,m.text,editable,kind);
 return `<div class="paid-postcard" data-face="${face}" data-content-kind="${kind}">${paidPhotoMarkup(m.photo,editable,kind)}<div class="paid-flip-stage"><div class="paid-flip-inner"><div class="paid-face paid-face-photo" aria-hidden="${face!=='photo'}" ${face==='photo'?'':'inert'}><img class="paid-attachment" src="${m.photo}" alt="Attached photo"><button type="button" class="paid-photo-flip-hit" data-paid-flip aria-label="${kind==='note'?'Read note':'Read letter'}" title="${kind==='note'?'Read note':'Read letter'}"></button></div><div class="paid-face paid-face-letter" aria-hidden="${face!=='letter'}" ${face==='letter'?'':'inert'}>${fixturePaperSurface(m.paper,m.text,editable,kind)}</div></div></div></div>`;
}
function flipPaidPostcard(card,face){
 card.dataset.face=face;if(card.closest('.received-card-stage'))overlay.dataset.receivedFace=face;const photo=face==='photo',readLabel=card.dataset.contentKind==='note'?'Read note':'Read letter';
 card.querySelector('.paid-face-photo').inert=!photo;card.querySelector('.paid-face-photo').setAttribute('aria-hidden',String(!photo));
 card.querySelector('.paid-face-letter').inert=photo;card.querySelector('.paid-face-letter').setAttribute('aria-hidden',String(photo));
 const toggle=card.querySelector('.paid-flip-toggle')||overlay.querySelector('.paid-flip-toggle');toggle.setAttribute('aria-pressed',String(!photo));toggle.setAttribute('aria-label',photo?readLabel:'View photo');toggle.querySelector('span').textContent=photo?readLabel:'View photo';
 applyLanguage();
}
root.addEventListener('click',e=>{const button=e.target.closest('[data-paid-flip]');if(button){const card=button.closest('.paid-postcard')||overlay.querySelector('.paid-postcard');flipGuideSeen=true;flipPaidPostcard(card,card.dataset.face==='photo'?'letter':'photo');}});
function fixtureButtons(items){return `<p id="state-error" class="error" role="alert"></p><div class="state-buttons">${items.map(([text,next],i)=>`<button class="${i?'secondary':'primary'}" data-design-next="${next}">${scenePrice(text)}</button>`).join('')}</div>`;}
function renderOwnedCollection(){
 if(!designWallet.entitlements.includes('paper-v1'))return renderDesignState('paper-confirm');
 sheet('Letter paper',`<div class="paper-selection"><div class="paper-showcase"><div class="paper-carousel" id="paid-paper-carousel" aria-label="Letter paper choices">${paperThemes.map((t,i)=>`<button class="paper-option" data-paid-theme="${t.id}" data-paid-index="${i}" aria-label="${t.name}"><span class="paper-thumb">${paperThumb(t)}</span></button>`).join('')}</div><div class="paper-current"><h2 id="paid-paper-name"></h2><p class="form-hint" id="paid-paper-status"></p></div></div><div class="paper-selection-footer"><p id="state-error" class="error" role="alert"></p><button class="primary" data-paid-apply>Use paper</button></div></div>`);
 const list=root.querySelector('#paid-paper-carousel');let start=null,swiped=false;const dir=appLanguage()==='ar'?-1:1;
 const move=n=>{const i=paperThemes.findIndex(t=>t.id===designGalleryPaper);designGalleryPaper=paperThemes[Math.max(0,Math.min(3,i+n))].id;paintOwnedCollection();};
 list.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();move((e.key==='ArrowRight'?1:-1)*dir);list.querySelector('.is-current')?.focus({preventScroll:true});});
 list.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;start={id:e.pointerId,x:e.clientX,y:e.clientY};swiped=false;});
 list.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){swiped=true;move((dx<0?1:-1)*dir);}});
 list.addEventListener('pointercancel',()=>{start=null;});
 list.addEventListener('click',e=>{if(swiped&&e.detail){e.preventDefault();e.stopPropagation();}swiped=false;},true);
 paintOwnedCollection();
}
function paintOwnedCollection(){
 const carousel=root.querySelector('#paid-paper-carousel');if(carousel)carousel.scrollLeft=0;
 const index=paperThemes.findIndex(t=>t.id===designGalleryPaper);
 root.querySelectorAll('#paid-paper-carousel .paper-option').forEach((el,i)=>{const d=i-index;el.style.setProperty('--card-offset',d);el.style.zIndex=String(10-Math.abs(d));el.classList.toggle('is-current',d===0);el.setAttribute('aria-current',String(d===0));el.tabIndex=Math.abs(d)>1?-1:0;});
 root.querySelector('#paid-paper-name').textContent=paperName(designGalleryPaper);
 root.querySelector('#paid-paper-status').textContent=designGalleryPaper===designPaper?'In use':designGalleryPaper==='classic'?'Free':'Owned';
 const button=root.querySelector('[data-paid-apply]');button.textContent='Use paper';applyLanguage();
}
const renderBeforePaidUse=renderDesignState;
renderDesignState=function(id){
 if(paidFixtureEntryId===id){
  if(id.startsWith('paper-received-'))designLetter={...paidLetterSnapshot(),paper:id.slice('paper-received-'.length),photo:photos[12]};
  paidFixtureEntryId=null;
  if(paperFixtureIds.includes(id)&&!id.startsWith('paper-received-')&&id!=='paper-whisper-locked')ensureDesignPaperOwned();
  if(id==='paid-wallet-used')designWallet=DoemetCommerce.apply(designWallet,{id:'fixture-send-'+designSendAttempt,kind:'send'});
 }

 if(id==='paper-collection-owned'){designState=id;return renderOwnedCollection();}
 if(id==='paper-selection-failed'||id==='paper-sync-failed'){
  designState=id;return sheet('Letter paper',`<div class="safety-intro"><h1>${id==='paper-selection-failed'?'Paper not changed':'Papers unavailable'}</h1><p>${id==='paper-selection-failed'?'Your previous paper and words are kept.':'We could not load your purchases. No new charge.'}</p></div>${fixtureButtons([['Try again',id==='paper-selection-failed'?'paper-applied-'+designGalleryPaper:'paper-collection-owned'],['Keep writing','paper-applied-'+designPaper]])}`);
 }
 const match=id.match(/^paper-(applied|preview|received)-(classic|moonlit|ocean|winter)$/);
 if(match){
  const [,stage,theme]=match;designState=id;
  if(stage!=='received'){if(theme!=='classic'&&!designWallet.entitlements.includes('paper-v1'))return renderDesignState('paper-confirm');designPaper=theme;designGalleryPaper=theme;}
  const read=stage==='received',preview=stage==='preview';
  if(read)return receivedPaperCard(theme);
  const title=preview?'Review letter':'Say hello';
  const m=paidLetterSnapshot();
  sheet(title,`<div class="paid-letter-heading"><h2>To ${esc(m.recipient)}</h2><p><span>${paperName(theme)}</span> · <span>${theme==='classic'?'Free':'Owned'}</span></p></div>${paidMessageCard(m,!preview)}${preview&&!m.photo?`<div class="paid-send-cost"><span>${designCarrier===1?'Bat':'Pigeon'}</span></div>`:''}${fixtureButtons(preview?[['Confirm · 10 diamonds','send-queued'],['Keep editing','paper-applied-'+theme]]:[['Review letter','paper-preview-'+theme]])}${!preview?'<button class="textbtn spaced" data-design-next="paper-collection-owned">Change paper</button>':''}`);applyLanguage();return;
 }
 if(id==='paper-whisper-locked'){
  designState=id;return sheet('Whisper',`<div class="safety-intro">${mascot(3,64)}<h1>A little at a time</h1><p>Words unfold over 6 hours. Photos open at the end.</p></div><div class="paid-locked">${ico('lock')}<b>Still unfolding</b><span>Moonlit post</span></div>${fixtureButtons([['Refresh','paper-received-moonlit'],['Back to letters','letters-empty']])}`);
 }
 if(id==='paper-bottle-published'){
  designState=id;return sheet('Your public bottle',`<div class="paid-letter-heading"><h2>River</h2><p>Nature · Public bottle</p></div>${fixturePaperSurface('ocean',designDraft,false,'note')}${fixtureButtons([['Delete public bottle','bottle-delete'],['My bottles','paid-bottle-list']])}`);
 }
 if(id==='paid-bottle-list'){designState=id;return sheet('My bottles',`<button class="menurow" data-design-next="paper-bottle-published"><span>Nature · Public bottle</span>${ico('chevron-right')}</button>`);}
 if(id==='paid-pigeon-journey'||id==='paid-bat-journey'){
  designCarrier=id==='paid-bat-journey'?1:0;designPaper=designCarrier?'winter':'moonlit';ensureDesignPaperOwned();return renderDesignState('send-queued');
 }
 if(id==='paid-wallet-used'){
  
  designState=id;const refunded=Object.values(designWallet.operations).some(op=>op.kind==='refund');
  return sheet('Wallet',`<div class="diamond-hero wallet-hero">${diamondArt()}<p>Balance</p><h1>${diamondPrice(designWallet.balance)}</h1></div><div class="payment-summary">${paymentRow('Theme pack',`<span>Owned</span> · ${diamondPrice(200,true)}`)}${paymentRow(designCarrier?'Bat':'Pigeon',`<span>${refunded?'Returned':'Spent'}</span> · ${diamondPrice(10,true)}`)}</div>${fixtureButtons([['View collection','paper-collection-owned'],['Back to letters','letters-queued']])}`);
 }
 if(id==='message-draft'&&designPaper!=='classic')return renderDesignState('paper-applied-'+designPaper);
 if(id==='send-review')return renderDesignState('paper-preview-'+designPaper);
 if(id==='send-queued'){
  if(!designWallet.operations['fixture-send-'+designSendAttempt]){designLetter=paidLetterSnapshot();designWallet=DoemetCommerce.apply(designWallet,{id:'fixture-send-'+designSendAttempt,kind:'send'});}
  designState=id;return renderPaidLetter(false);
 }
 if(id==='paid-letter-detail') {designState=id;return renderPaidLetter(false);}
 if(id==='delivered'&&designLetter){designState=id;return renderPaidLetter(true);}
 if(id==='letters-queued'){designState=id;return sheet('Letters',`<button class="menurow" data-design-next="paid-letter-detail"><span class="grow"><b>To ${esc(designRecipient)}</b><small>On the way</small></span>${ico('chevron-right')}</button>`);}
 renderBeforePaidUse(id);
};
// Capture reset runs before the original fixture seed; normal app visits never set this context.
root.addEventListener('doemet:design-state',e=>{designPaper='classic';designGalleryPaper='moonlit';designCarrier=0;designLetter=null;designPhoto='';designRecipient='June';designRequestIntro='';flipGuideSeen=false;paidFixtureEntryId=e.detail;paidUseHistory=[];paidUseMode=/^(paper|paid|purchase|wallet|send)-/.test(e.detail);designState=null;},true);
root.addEventListener('click',e=>{
 const card=e.target.closest('[data-paid-theme]');if(card){designGalleryPaper=card.dataset.paidTheme;paintOwnedCollection();return;}
 if(e.target.closest('[data-paid-apply]'))renderDesignState('paper-applied-'+designGalleryPaper);
});

let paidUseHistory=[],paidUseMode=false,paidUseDepth=0,paidUseRestoring=false;
const paintPaidUseState=renderDesignState;
renderDesignState=function(id){
 const outer=paidUseDepth===0,previous=designState;
 if(outer&&paidUseMode&&!paidUseRestoring&&previous&&previous!==id)paidUseHistory.push(previous);
 paidUseDepth++;
 try{return paintPaidUseState(id)}finally{paidUseDepth--;if(outer&&id==='send-queued'&&previous==='send-review')paidUseHistory=['letters-queued'];}
};
root.addEventListener('click',e=>{
 if(!paidUseMode||!paidUseHistory.length||!e.target.closest('.sheet-header [data-a="close"]'))return;
 e.preventDefault();e.stopImmediatePropagation();
 const editor=root.querySelector('#state-words');if(editor)designDraft=editor.value;
 const previous=paidUseHistory.pop();paidUseRestoring=true;
 try{renderDesignState(previous)}finally{paidUseRestoring=false;}
},true);

const receivedPaperKept=new Set();
function renderPaidLetter(delivered){
 const m=designLetter||paidLetterSnapshot();
 sheet('Your postcard',`<div class="paid-letter-heading"><h2>To ${esc(m.recipient)}</h2><p>${delivered?'Delivered':'On the way'} · ${m.carrier===1?'Bat':'Pigeon'}</p></div>${paidMessageCard(m)}${delivered?fixtureButtons([['Recall letter','recall-confirm']]):`<p class="form-hint">${m.carrier===1?'Night flight · 2 hours':'2–12 hours'} · <span>${paperName(m.paper)}</span></p><button class="textbtn" data-design-next="send-cancel">Cancel delivery</button>`}`);
 applyLanguage();
}
const receivedPostcards=new Map();let receivedPostcardSerial=0;
function receivedPaperCard(theme,incoming=null,contextKey=''){
 const m=incoming||designLetter||{...paidLetterSnapshot(),paper:theme};
 if(m.photo&&!flipGuideSeen&&!directFixtureSeed){showFlipIntro(()=>receivedPaperCard(theme,m,contextKey),m);return;}
 const key=contextKey||'postcard-'+(++receivedPostcardSerial);receivedPostcards.set(key,{message:{...m},theme});if(receivedPostcards.size>24)receivedPostcards.delete(receivedPostcards.keys().next().value);
 const inbox=!!m.inboxId,title='A postcard from '+m.sender;
 setSafetyContext('Letter',m.inboxId||'letter:river:paper-'+m.paper,m.sender,title,m.text);
 sheet(title,`<div class="detail-meta received-meta">${personAvatar(m.sender,m.senderAvatar||'',!m.inboxId&&m.sender==='River','received-avatar')}<span class="detail-author-name"><span data-no-i18n>${esc(m.sender)}</span><small><span>${m.carrier===1?'Bat':'Pigeon'}</span> · <span>Arrived</span></small></span><button class="iconbtn" data-a="safety" aria-label="Safety options">${ico('ellipsis')}</button></div><div class="received-card-stage">${paidMessageCard(m,false,'letter')}</div><div class="actions received-actions"><button class="secondary" ${inbox?'data-a="bookmark"':`data-paid-keep="${theme}"`} aria-pressed="${inbox?state.saved:receivedPaperKept.has(theme)}">${ico('bookmark')} <span>${(inbox?state.saved:receivedPaperKept.has(theme))?'Saved':'Save'}</span></button><button class="primary" ${inbox?'data-a="letter-june"':'data-paid-reply'}>${ico('reply')} <span>Reply</span></button></div>`);
 overlay.dataset.receivedPaper=theme;overlay.dataset.receivedKey=key;overlay.dataset.receivedFace='letter';const card=overlay.querySelector('.paid-postcard');
 if(card){const tools=card.querySelector('.paid-read-tools');if(tools)overlay.querySelector('.received-meta').append(tools);flipPaidPostcard(card,'letter');}
 applyLanguage();
}
function restoreReceivedPostcard(key,face='letter'){
 const saved=receivedPostcards.get(key);if(!saved)return actions.read();receivedPaperCard(saved.theme,saved.message,key);const card=overlay.querySelector('.paid-postcard');if(card&&face==='photo')flipPaidPostcard(card,'photo');
}
function openInboxPostcard(){
 if(isBlocked('June')||isHiddenContent('letter:june:postcard'))return toast('This letter is hidden.');
 state.readLetters=[...new Set([...(state.readLetters||[]),'letter:june:postcard'])];content.querySelector('[data-a=read] .pill')?.remove();save();

 receivedPaperCard('classic',{inboxId:'letter:june:postcard',sender:'June',senderAvatar:photos[5],recipient:state.name,paper:'classic',carrier:0,photo:photos[5],text:'A little sunshine from my side of the world.\nWhat made you smile today?\n— June'});
}
function toggleInboxPostcardKeep(){
 const before=state.saved;state.saved=!before;try{save();}catch{state.saved=before;return toast('Could not save. Try again.');}
 const button=overlay.querySelector('[data-a="bookmark"]');if(button){button.setAttribute('aria-pressed',String(state.saved));button.querySelector('span').textContent=state.saved?'Saved':'Save';}applyLanguage();
}
root.addEventListener('change',async e=>{
 if(e.target.id!=='paid-photo-input')return;const file=e.target.files?.[0];if(!file)return;
 const error=root.querySelector('#state-error');
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024){error.textContent='Choose a JPG, PNG or WebP under 10 MB.';return;}
 designDraft=root.querySelector('#state-words').value;const previous=designPhoto;
 try{const url=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});await new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=reject;img.src=url;});designPhoto=url;if(!flipGuideSeen)showFlipIntro(()=>renderDesignState('paper-applied-'+designPaper),paidLetterSnapshot());else renderDesignState('paper-applied-'+designPaper);}catch{designPhoto=previous;error.textContent='Photo could not be added. Choose it again.';}
});
root.addEventListener('click',e=>{
 if(e.target.closest('[data-paid-photo-remove]')){designDraft=root.querySelector('#state-words').value;designPhoto='';renderDesignState('paper-applied-'+designPaper);}
 if(e.target.closest('[data-paid-reply]')){designRecipient='River';designDraft='';designPhoto='';designLetter=null;renderDesignState('paper-applied-'+designPaper);}
 const b=e.target.closest('[data-paid-keep]');if(!b)return;const theme=b.dataset.paidKeep;if(receivedPaperKept.has(theme))receivedPaperKept.delete(theme);else receivedPaperKept.add(theme);b.setAttribute('aria-pressed',String(receivedPaperKept.has(theme)));b.querySelector('span').textContent=receivedPaperKept.has(theme)?'Saved':'Save';applyLanguage();
});

const renderBeforeWalletDesign=renderDesignState;
renderDesignState=function(id){
 if(['wallet-empty','wallet-pending','purchase-success','purchase-failed','purchase-pending'].includes(id)){
  designState=id;
  if(id==='purchase-success')designWallet=DoemetCommerce.apply(designWallet,{id:'fixture-purchase-'+designPurchaseAttempt,kind:'credit',amount:designPurchasePack.amount});
  const pending=['wallet-pending','purchase-pending'].includes(id),failed=id==='purchase-failed',success=id==='purchase-success';
  const banner=pending?`<div class="wallet-status"><b>Purchase pending</b><span class="inline-spinner" aria-hidden="true"></span></div>`:failed?`<div class="wallet-status"><b>Purchase unsuccessful</b><button class="textbtn" data-design-next="purchase-confirm">Try again</button></div>`:success?'<div class="wallet-status"><b>Diamonds added</b></div>':'';
  sheet('Diamonds',walletMarkup(designWallet.balance,true,banner,designWallet));
  if(pending)overlay.querySelectorAll('[data-fixture-pack]').forEach(b=>b.disabled=true);applyLanguage();return;
 }
 if(id==='purchase-confirm'){
  designState=id;sheet('Buy diamonds',`<div class="diamond-hero wallet-hero simple-wallet">${diamondArt()}<h1>${diamondPrice(designPurchasePack.amount,true)}</h1><p><bdi>${designPurchasePack.price} USD</bdi></p></div><dl class="payment-summary">${paymentRow('Balance',diamondPrice(designWallet.balance,true))}${paymentRow('After purchase',diamondPrice(designWallet.balance+designPurchasePack.amount,true))}</dl>${fixtureButtons([['Confirm purchase','purchase-pending'],['Cancel','wallet-empty']])}`);applyLanguage();return;
 }
 if(id==='paper-shortfall'){
  const old=stateScenes[id];stateScenes[id]={...old,rows:[['Cost','200 diamonds'],['Balance',designWallet.balance+' diamonds'],['Still needed',Math.max(0,200-designWallet.balance)+' diamonds']]};renderBeforeWalletDesign(id);stateScenes[id]=old;return;
 }
 renderBeforeWalletDesign(id);
};
root.addEventListener('click',e=>{const b=e.target.closest('[data-fixture-pack]');if(!b)return;if(designWallet.operations['fixture-purchase-'+designPurchaseAttempt])designPurchaseAttempt++;designPurchasePack=diamondPacks[Number(b.dataset.fixturePack)];renderDesignState('purchase-confirm');});

root.addEventListener('click',e=>{const b=e.target.closest('[data-design-next="purchase-confirm"]');if(b&&designState==='paper-shortfall'){if(designWallet.operations['fixture-purchase-'+designPurchaseAttempt])designPurchaseAttempt++;designPurchasePack=diamondPacks[1];}},true);

// Bottle feedback stays with its content, rather than opening status-only screens.
const renderBeforeBottleCompact=renderDesignState;
renderDesignState=function(id){
 if(!['bottle-empty','bottle-review','bottle-reviewing','bottle-delayed','bottle-published','bottle-delete'].includes(id))return renderBeforeBottleCompact(id);
 designState=id;
 if(id==='bottle-empty')return sheet('My bottles',`<div class="empty">${mascot(4,56)}<h2>No bottles yet</h2><p>Share a thought on a topic you enjoy.</p><button class="primary" data-design-next="bottle-review">Write a bottle</button></div>`);
 if(id==='bottle-delete')return sheet('Your bottle',`${paidMessageCard(paidLetterSnapshot())}<div class="notice">Delete this public bottle?</div>${fixtureButtons([['Delete','bottle-empty'],['Keep bottle','bottle-published']])}`);
 const editing=id==='bottle-review',status=id==='bottle-reviewing'?'Under review':id==='bottle-delayed'?'Not published · Try again':id==='bottle-published'?'Published':'Public · Nature';
 sheet(editing?'Public bottle':'My bottles',`<div class="paid-letter-heading"><h2>River</h2><p>${status}</p></div>${paidMessageCard(paidLetterSnapshot(),editing)}${fixtureButtons(editing?[['Publish · Free','bottle-reviewing']]:id==='bottle-delayed'?[['Try again','bottle-reviewing']]:[])}${id==='bottle-published'?'<button class="textbtn" data-design-next="bottle-delete">Delete</button>':!editing?'<button class="textbtn" data-design-next="bottle-review">Keep editing</button>':''}`);
};

// Keep consequential confirmations over content; routine outcomes remain inline.
const feedbackParents={
 'send-cancel':'send-queued','send-cancelled':'message-draft','send-failed':'message-draft','send-unknown':'send-queued',
 'recall-confirm':'delivered','recalled':'delivered','recall-expired':'delivered-readonly','copy-done':'delivered-readonly',
 'upload-failed':'message-draft',
 'request-expired':'request-form','request-cooldown':'request-form','request-limit':'request-form','request-failed':'request-form',
 'report-submitted':'report-reviewing','report-resolved':'report-reviewing','report-failed':'report-compose','appeal-received':'report-reviewing',
 'live-denied':'live-ready','live-end-confirm':'live-active','live-muted':'live-manage','live-removed':'live-manage',
 'logout-confirm':'account-settings','delete-confirm':'account-settings','delete-failed':'account-settings','login-failed':'login-form',
 'paper-owned':'paper-collection-owned','paper-selection-failed':'paper-collection-owned','paper-sync-failed':'paper-applied-classic',
 'purchase-confirm':'wallet-empty','paper-confirm':'paper-collection-owned','paper-shortfall':'paper-applied-classic'
};
const renderBeforeFeedback=renderDesignState;
function renderFixtureFeedback(id){
 const c=id==='paper-selection-failed'?{heading:'Paper not changed',body:'Your previous paper and words are kept.',buttons:[['Try again','paper-collection-owned'],['Keep writing','message-draft']]}:id==='paper-sync-failed'?{heading:'Papers unavailable',body:'No new charge. Your draft is kept.',buttons:[['Try again','paper-collection-owned'],['Keep writing','message-draft']]}:stateScenes[id],editor=root.querySelector('#state-words');if(editor)designDraft=editor.value;
 let previous=designState;
 if(id==='paper-owned'){designWallet=DoemetCommerce.apply(designWallet,{id:'fixture-paper',kind:'paper'});previous='paper-collection-owned';renderBeforeFeedback(previous);}
 if(['send-cancelled','send-failed'].includes(id)){
  if(designWallet.operations['fixture-send-'+designSendAttempt])designWallet=DoemetCommerce.apply(designWallet,{id:'fixture-refund-'+designSendAttempt,kind:'refund',original:'fixture-send-'+designSendAttempt});
  previous='message-draft';renderBeforeFeedback(previous);
 }else if(id==='recalled'){
  designLetter={...(designLetter||paidLetterSnapshot()),recalled:true};previous='delivered';renderDesignState(previous);
 }else if(overlay.hidden||!previous||feedbackParents[previous]){
  previous=feedbackParents[id];
  if(previous==='paper-collection-owned'&&!designWallet.entitlements.includes('paper-v1'))previous='paper-applied-classic';
  renderDesignState(previous);
 }
 const rows=id==='purchase-confirm'?paymentRow('Diamonds',diamondPrice(designPurchasePack.amount,true))+paymentRow('Total',`<bdi>${designPurchasePack.price} USD</bdi>`):id==='paper-shortfall'?paymentRow('Needed',diamondPrice(Math.max(0,200-designWallet.balance),true))+paymentRow('Balance',designWallet.balance.toLocaleString(appLanguage())):id==='paper-confirm'?paymentRow('Cost',diamondPrice(200,true))+(designWallet.entitlements.includes('paper-v1')?'':paymentRow('Balance',designWallet.balance.toLocaleString(appLanguage()))):'';
 const heading=id==='purchase-confirm'?'Buy diamonds':id==='copy-done'?'Copy text':id==='paper-owned'?'Papers unlocked':c.heading;
 const body=id==='purchase-confirm'?'':id==='copy-done'?'Select the words below to copy.':id==='send-failed'?'Your draft is kept. 10 diamonds returned.':c.body;
 const confirmationIds=new Set(['send-cancel','recall-confirm','purchase-confirm','paper-confirm','paper-shortfall','logout-confirm','delete-confirm','live-end-confirm','copy-done']);
 if(!confirmationIds.has(id)){
  if(id==='delete-pending'){
   const button=overlay.querySelector('[data-a="delete-account"]');if(button){button.disabled=true;button.innerHTML='<span class="inline-spinner" aria-hidden="true"></span><span>Deleting…</span>';}applyLanguage();return;
  }
  if(id==='login-loading'){
   const button=overlay.querySelector('.primary');if(button){button.disabled=true;button.innerHTML='<span class="inline-spinner" aria-hidden="true"></span><span>Signing in…</span>';}applyLanguage();return;
  }
  const successes=new Set(['send-cancelled','recalled','paper-owned','report-submitted','appeal-received','live-muted','live-removed','delete-complete','live-ended']);
  if(successes.has(id)){toast(heading);applyLanguage();return;}
  if(id==='report-resolved'){
   const badge=overlay.querySelector('.report-summary .pill');if(badge)badge.textContent='Content removed';overlay.querySelector('[data-design-next="report-resolved"]')?.remove();applyLanguage();return;
  }
  if(id==='request-limit'){
   const button=overlay.querySelector('[data-design-next="request-pending"]');if(button){button.disabled=true;button.textContent='Try tomorrow';}toast('Daily request limit reached.');applyLanguage();return;
  }
  const choice=c.buttons?.find(([label])=>!/^(Done|Back|Cancel|Keep|Close)/i.test(label));
  if(choice&&choice[1]!==previous){
   const selectors={'send-failed':'[data-design-next^="paper-preview-"]','request-failed':'[data-design-next="request-pending"]','report-failed':'[data-design-next="report-submitted"]','login-failed':'.primary','delete-failed':'[data-a="delete-account"]','delete-verify':'[data-a="delete-account"]','paper-selection-failed':'[data-paid-apply]','paper-sync-failed':'.primary'};
   const existing=overlay.querySelector(selectors[id]||'[data-design-next="'+choice[1]+'"]');
   if(existing){existing.removeAttribute('data-a');existing.dataset.designNext=choice[1];existing.innerHTML=scenePrice(choice[0]);}
   else if(id==='upload-failed'){
    const pick=overlay.querySelector('.paid-photo-pick');if(pick)pick.outerHTML=`<button class="secondary" data-design-next="upload-ready">Retry photo</button>`;
   }
  }
  if(id==='delete-verify'){applyLanguage();return;}
  const message=id==='send-failed'?'Delivery unsuccessful. 10 diamonds returned.':id==='request-expired'?'Request expired':id==='recall-expired'?'Recall period ended':heading;
  toast(message);applyLanguage();return;
 }
 showPayment({stage:'feedback',title:heading,description:body,art:'',rows,primary:'',secondary:''});
 const dialog=overlay.querySelector('#dm-payment');dialog.dataset.stateFeedback=id;
 if(id==='copy-done'){const field=document.createElement('textarea');field.readOnly=true;field.value=designLetter?.text||designDraft;dialog.append(field);field.select();}
 const choices=['copy-done','send-cancelled','recalled','recall-expired','paper-owned'].includes(id)?[['Done',null]]:c.buttons;
 dialog.insertAdjacentHTML('beforeend',`<div class="state-feedback-actions">${choices.map(([label,next],i)=>`<button class="${i?'payment-cancel':'primary'}" ${next?`data-design-next="${next}"`:"data-feedback-dismiss"}>${scenePrice(label)}</button>`).join('')}</div>`);
 dialog.addEventListener('close',()=>{if(designState===id)designState=previous;},{once:true});
 designState=id;applyLanguage();
}
renderDesignState=function(id){
 if(feedbackParents[id])return renderFixtureFeedback(id);
 if(id==='message-draft')return renderBeforeFeedback('paper-applied-'+designPaper);
 if(['delivered','delivered-readonly'].includes(id)){
  designState=id;designLetter=designLetter||paidLetterSnapshot();
  if(designLetter.recalled){sheet('Your postcard',`<div class="paid-letter-heading"><h2>To ${esc(designLetter.recipient)}</h2><p>Recalled</p></div><div class="notice">This letter has been recalled.</div>`);return;}
  renderPaidLetter(true);if(id==='delivered-readonly')overlay.querySelector('[data-design-next="recall-confirm"]')?.remove();return;
 }
 return renderBeforeFeedback(id);
};
root.addEventListener('click',e=>{const dismiss=e.target.closest('[data-feedback-dismiss]');if(dismiss){dismiss.closest('dialog').close();e.preventDefault();e.stopImmediatePropagation();return;}const button=e.target.closest('dialog[data-state-feedback] [data-design-next]');if(button)button.closest('dialog').close();},true);

// Reuse the product pages; fixtures no longer create text-only stand-ins.
const renderBeforePolishedEmpty=renderDesignState;
renderDesignState=function(id){
 if(id==='letters-empty'){designState=id;const regularList=mailList;state.page='letters';state.tab='Inbox';try{mailList=()=>mailboxEmpty('Inbox',true);render();}finally{mailList=regularList;}applyLanguage();return;}
 if(id==='request-form'){
  designState=id;connectionDetail('Luna',null,{status:'none',note:''});requestIntro();
  const field=overlay.querySelector('#dm-request-intro');field.value=designRequestIntro;
  const send=overlay.querySelector('[data-a="request-send"]');send.removeAttribute('data-a');send.dataset.designNext='request-pending';applyLanguage();return;
 }
 if(id==='request-pending'){
  const field=overlay.querySelector('#dm-request-intro');if(field)designRequestIntro=field.value;
  designState=id;connectionDetail('Luna',null,{status:'pending',note:designRequestIntro||'Hi Luna! I enjoy photography and winter walks too.'});applyLanguage();return;
 }
 if(id==='request-cooldown'){designState=id;connectionDetail('Luna',null,{status:'cooldown',note:''});applyLanguage();return;}
 if(id==='support-state'||id==='account-settings'){designState=id;settingsView();if(id==='support-state')overlay.querySelector('#settings-support')?.scrollIntoView({block:'nearest'});return;}
 return renderBeforePolishedEmpty(id);
};
actions.support=()=>{settingsView();overlay.querySelector('#settings-support')?.scrollIntoView({block:'nearest'});};

// Same edit screen, two fixture faces after a sample local photo selection.
for(const id of ['paper-photo-front','paper-photo-back'])stateScenes[id]={title:'Say hello',buttons:[]};
const renderBeforePhotoFaces=renderDesignState;
renderDesignState=function(id){
 if(id==='paper-photo-front'||id==='paper-photo-back'){
  designPhoto=photos[12];ensureDesignPaperOwned();renderBeforePhotoFaces('paper-applied-moonlit');
  if(id==='paper-photo-back')flipPaidPostcard(overlay.querySelector('.paid-postcard'),'letter');return;
 }
 return renderBeforePhotoFaces(id);
};

// First-use teaching is a dedicated screen, never a corner overlay on real letters.
let directFixtureSeed=false;
root.addEventListener('doemet:design-state',()=>{directFixtureSeed=true;queueMicrotask(()=>{directFixtureSeed=false;});},true);
function showFlipIntro(onExit,model){
 const message=model||{...paidLetterSnapshot(),paper:'moonlit',photo:photos[12]};
 sheet('Tap to flip',`<div class="flip-intro-page"><div class="flip-intro-copy"><h1>One card. Two sides.</h1><p>A photo in front. Your words on the back.</p></div><div class="flip-intro-demo">${paidMessageCard(message)}<button type="button" class="flip-intro-hand" aria-label="Tap to flip"><img src="${commerceAssets.tapHand}" alt=""></button></div><button class="primary" data-intro-exit>Got it</button></div>`);
 const page=overlay.querySelector('.flip-intro-page'),card=page.querySelector('.paid-postcard'),hand=page.querySelector('.flip-intro-hand');let leaving=false;
 const exit=()=>{if(leaving)return;leaving=true;flipGuideSeen=true;if(designState==='flip-intro')designState=null;onExit();};
 const skip=overlay.querySelector('.sheet-header [data-a="close"]');skip.removeAttribute('data-a');skip.setAttribute('aria-label','Skip introduction');skip.className='textbtn intro-skip';skip.textContent='Skip';skip.onclick=exit;
 page.querySelector('[data-intro-exit]').onclick=exit;page.querySelector('[data-intro-exit]').dataset.a='flip-intro-done';actions['flip-intro-done']=exit;
 const turn=()=>{hand.hidden=true;flipPaidPostcard(card,card.dataset.face==='photo'?'letter':'photo');};
 page.querySelector('.flip-intro-demo').addEventListener('click',e=>{if(!e.target.closest('.paid-flip-stage,.flip-intro-hand'))return;e.preventDefault();e.stopPropagation();turn();});
 // Keep the first frame readable; only a deliberate tap flips the card.
 applyLanguage();
}
stateScenes['flip-intro']={title:'Tap to flip',buttons:[]};
const renderBeforeFlipIntro=renderDesignState;
renderDesignState=function(id){
 if(id==='flip-intro'){designState=id;designLetter={...paidLetterSnapshot(),paper:'moonlit',photo:photos[12]};showFlipIntro(()=>renderDesignState('paper-received-moonlit'),designLetter);return;}
 return renderBeforeFlipIntro(id);
};

// Audit corrections: attachment states and free paper retain the originating card.
const renderBeforeAuditStates=renderDesignState;
renderDesignState=function(id){
 if(id==='paper-free'){
  designState=id;sheet('Letter paper',`<div class="paper-current"><h2>Classic</h2><span>Free</span></div>${fixturePaperSurface('classic',designDraft)}${fixtureButtons([['Use Classic','paper-applied-classic']])}`);return;
 }
 if(id==='upload-ready'||id==='upload-reading'){
  if(id==='upload-ready')designPhoto=photos[5];
  renderBeforeAuditStates('paper-applied-'+designPaper);designState=id;
  if(id==='upload-reading'){
   const tools=overlay.querySelector('.paid-photo-tools');tools.insertAdjacentHTML('afterend',`<div class="inline-photo-status" role="status"><span>Preparing photo…</span><progress max="100" value="45" aria-label="Photo preparation"></progress><button class="textbtn" data-design-next="message-draft">Cancel</button></div>`);
   overlay.querySelector('[data-design-next="paper-preview-'+designPaper+'"]')?.setAttribute('disabled','');
  }return;
 }
 return renderBeforeAuditStates(id);
};

// Loading and account outcomes belong to their source view, not blank status pages.
Object.assign(feedbackParents,{'login-loading':'login-form','delete-verify':'account-settings','delete-pending':'account-settings','delete-complete':'signed-out','live-ended':'live-ready'});
const renderBeforeAuditFeedback=renderDesignState;
renderDesignState=function(id){
 if(id==='signed-out'){designState=id;return accountWelcomeView();}
 if(['login-loading','delete-verify','delete-pending','delete-complete','live-ended'].includes(id))return renderFixtureFeedback(id);
 if(id==='live-connecting'){
  renderBeforeAuditFeedback('live-ready');designState=id;
  overlay.querySelector('.state-live').insertAdjacentHTML('afterend','<div class="notice" role="status">Connecting…</div>');
  const start=overlay.querySelector('[data-design-next="live-connecting"]');start.disabled=true;start.textContent='Connecting…';return;
 }
 if(id==='live-manage'){
  designState=id;sheet('Viewers',`<div class="detail-meta">${personAvatar('June',photos[5])}<div class="grow"><h3>June</h3></div></div><div class="safety-menu">${fixtureButtons([['Mute viewer','live-muted'],['Remove viewer','live-removed']])}</div>`);return;
 }
 if(id==='report-compose'){
  designState=id;setSafetyContext('Profile','fixture-profile:luna','Luna','Luna’s profile');reportForm();
  const send=overlay.querySelector('[data-a="report-save"]');send.removeAttribute('data-a');send.dataset.designNext='report-submitted';return;
 }
 if(id==='report-reviewing'){
  designState=id;sheet('Your report',`<div class="report-summary"><span class="safety-kicker">DM-2401</span><h2>Profile report</h2><p>Luna</p><p class="pill">Under review</p></div>`);return;
 }
 if(id==='appeal-form'&&designDraft==='A little sunshine from my side of the world. What made you smile today?')designDraft='';
 return renderBeforeAuditFeedback(id);
};

// Activity is an expanded state of the same wallet, never a separate navigation page.
stateScenes['wallet-activity']={title:'Diamonds',buttons:[]};
const renderBeforeWalletActivity=renderDesignState;
renderDesignState=function(id){
 if(id!=='wallet-activity')return renderBeforeWalletActivity(id);
 designState=id;designWallet=DoemetCommerce.create();
 for(const op of [{id:'activity-topup',kind:'credit',amount:330},{id:'activity-paper',kind:'paper'},{id:'activity-send',kind:'send'},{id:'activity-refund',kind:'refund',original:'activity-send'}])designWallet=DoemetCommerce.apply(designWallet,op);
 sheet('Diamonds',walletMarkup(designWallet.balance,true,'',designWallet));applyLanguage();
};

// Retired safety presentation screens resolve to the single report list.
const beforeCompactReportStates=renderDesignState;
renderDesignState=function(id){
 if(['report-reviewing','report-resolved','appeal-form','appeal-received','report-submitted'].includes(id)){designState=id;pendingView=null;reportHistory();applyLanguage();return;}
 return beforeCompactReportStates(id);
};

// Preflight, refusal and connection share the actual setup layout and header.
const beforeFittedLiveSetup=renderDesignState;
renderDesignState=function(id){
 if(['live-ready','live-permission','live-denied','live-connecting'].includes(id)){
  designState=id;return hostSetup({fixture:true,phase:id==='live-denied'?'denied':id==='live-connecting'?'connecting':'idle'});
 }
 return beforeFittedLiveSetup(id);
};

// Avatar routing is shared by receipts, mailbox rows, live hosts and personal pages.
root.addEventListener('click',e=>{const avatar=e.target.closest('[data-profile-person]');if(!avatar)return;e.preventDefault();e.stopImmediatePropagation();if(avatar.dataset.profileOwn==='true')ownPublicProfile();else connectionDetail(avatar.dataset.profilePerson);},true);

// Illustration describes travelling without pretending to be live tracking.
actions.journey=()=>sheet('A hello in flight',`<div class="journey-visual"><div class="journey-status"><span>In flight</span></div><div class="journey-sky" aria-hidden="true"><img class="journey-finished-art" src="${commerceAssets.journey}" alt=""></div><div class="journey-people"><div>${personAvatar('June',photos[5])}<span>June</span></div><span class="journey-arrow" aria-hidden="true">${ico('arrow-right')}</span><div>${personAvatar(state.name,photos[state.avatarId]||'',true)}<span>You</span></div></div><h1>About 2h 14m</h1><p class="form-hint">Tracking unavailable</p></div>`);
actions['journey-plaza']=()=>voicePlaza();forwardActions.add('journey-plaza');

// A profile-incomplete homepage uses the normal home view and its actual edit flow.
stateScenes['home-incomplete']={title:'Discover',buttons:[]};
const renderBeforeProfileEmpty=renderDesignState;renderDesignState=function(id){if(id==='home-incomplete'){designState=id;state.page='home';state.feed='For you';state.bio='';state.profileDetails={interests:[]};state.profileSetupComplete=false;state.adultConfirmed=true;render();return;}return renderBeforeProfileEmpty(id);};

// Public bottles are browsed explicitly; they are not private inbox deliveries.
function publicBottleShelf(){const b=samplePublicBottle,available=!isBlocked(b.author)&&!isHiddenContent(b.id),own=state.sent.map((m,i)=>({m,i})).filter(x=>x.m.carrier===4);return `<div class="bottle-shelf-intro"><div><h2>Public bottles</h2><p>Signed notes. Shared interests.</p></div><button class="iconbtn" data-a="new-bottle" aria-label="Write a bottle">${ico('pen-line')}</button></div>${own.map(({m,i})=>`<button class="mailrow" data-sent="${i}">${mascot(4,44)}<span class="grow"><b>Your bottle</b><small>${esc(m.to)} · Pending</small></span>${ico('chevron-right')}</button>`).join('')}${available?`<button class="bottle-shelf-card" data-a="discover"><img src="${photos[b.photo]}" alt="Snowy adventure"><span><b>${esc(b.topic)}</b><small>By ${esc(b.author)}</small></span>${ico('chevron-right')}</button>`:`<div class="empty">${mascot(4,72)}<h2>No bottles here yet</h2><p>Share a thought of your own.</p></div>`}`;}
actions['new-bottle']=()=>{state.carrier=4;state.composeSource='chooser';state.composeRecipient='';compose();};forwardActions.add('new-bottle');

// The same viewer composition powers ordinary offline rooms and isolated online examples.
let viewerFixture=false,viewerComments=[],viewerRenderedComments=[],viewerHeartTimer=null;
function renderLiveViewer(photo=5,fixture=false){
 livePhoto=[5,7].includes(photo)?photo:5;roomHost=livePhoto===7?'Luna':'June';roomIsVideo=true;viewerFixture=fixture;
 if(isBlocked(roomHost)||isHiddenContent('room:video:'+roomHost))return toast('This room is hidden.');
 setSafetyContext('Live room','room:video:'+roomHost,roomHost,roomHost+'’s live broadcast');
 const comments=fixture?[{name:'Luna',photo:7,text:'Love this little moment. ❤️'},{name:'Elliot',photo:11,text:'Such a good story! 😊'},{name:'Sofia',photo:8,text:'Hello from here 👋'},{name:'Mia',photo:6,text:'This made my day 💜'},{name:'Theo',photo:1,text:'Good evening, everyone!'},...viewerComments]:[];
 viewerRenderedComments=comments;
 sheet('Live room',`<div class="live-viewer ${fixture?'is-online':'is-offline'}"><video class="viewer-picture live-player" poster="${photos[livePhoto]}" playsinline muted aria-label="${fixture?'Live broadcast':'Broadcast offline'}"></video><div class="viewer-shade"></div><div class="viewer-header"><button class="viewer-back" data-a="close" aria-label="Back">${ico('arrow-left')}</button><div class="viewer-host">${personAvatar(roomHost,photos[livePhoto])}<div><b data-no-i18n>${esc(roomHost)}</b><small>${fixture?'Live':'Offline'}</small></div></div><span class="viewer-count">${ico('eye')}<b>${fixture?'3.6K':'0'}</b></span><button class="viewer-more" data-a="viewer-safety" aria-label="Report live room or block ${esc(roomHost)}">${ico('ellipsis')}</button></div><div class="viewer-comments" aria-live="polite">${comments.map((m,i)=>`<div class="viewer-comment">${personAvatar(m.name,photos[m.photo]||'')}<button class="viewer-comment-copy" data-live-comment="${i}" aria-label="Comment options"><small data-no-i18n>${esc(m.name)}</small><p data-no-i18n dir="auto">${esc(m.text)}</p></button></div>`).join('')}${fixture?'':'<p class="viewer-offline-note">This broadcast is offline.</p>'}</div><button class="viewer-sound" data-a="live-sound" aria-label="${liveMuted?'Unmute':'Mute'} broadcast audio" aria-pressed="${liveMuted}" ${fixture?'':'disabled'}>${ico(liveMuted?'volume-x':'volume-2')}</button><div class="viewer-reactions" aria-hidden="true"></div><div class="viewer-compose"><div class="viewer-input"><input id="viewer-comment" maxlength="120" placeholder="${fixture?'Write a comment…':'Broadcast offline'}" aria-label="Write a comment" ${fixture?'':'disabled'}><button data-a="viewer-send" aria-label="Send comment" ${fixture?'':'disabled'}>${ico('send')}</button></div><button class="viewer-heart" data-a="viewer-heart" aria-label="Like broadcast" ${fixture?'':'disabled'}>${ico('heart')}</button></div><p id="viewer-error" class="error" role="alert"></p></div>`);
 overlay.dataset.liveFixture=String(fixture);overlay.querySelector('.live-player').muted=liveMuted;const log=overlay.querySelector('.viewer-comments');log.scrollTop=log.scrollHeight;
}
videoRoomView=(photo=livePhoto)=>renderLiveViewer(photo,false);
actions['viewer-safety']=()=>actions.safety();forwardActions.add('viewer-safety');
actions['viewer-send']=()=>{if(!viewerFixture)return;const input=root.querySelector('#viewer-comment');if(!input.value.trim())return input.focus();if(checkTextField('#viewer-comment','viewer-error'))return;viewerComments.push({name:state.name,photo:state.avatarId,mine:true,text:input.value.trim()});viewerComments=viewerComments.slice(-4);renderLiveViewer(livePhoto,true);root.querySelector('#viewer-comment').focus();};
actions['viewer-heart']=()=>{if(!viewerFixture)return;const box=root.querySelector('.viewer-reactions');box.replaceChildren();const heart=document.createElement('span');heart.textContent='♥';box.append(heart);clearTimeout(viewerHeartTimer);viewerHeartTimer=setTimeout(()=>heart.remove(),1200);};
const ordinaryWalletMarkup=walletMarkup;
walletMarkup=function(...args){return ordinaryWalletMarkup(...args).replace(/<details class="wallet-activity"[\s\S]*?<\/details>/,m=>`<template id="wallet-history-data">${m}</template>`);};
const sheetBeforeWalletHistory=sheet;
sheet=function(title,body){sheetBeforeWalletHistory(title,body);if(overlay.querySelector('.simple-wallet'))setHeaderReport('wallet-history','Payment history','receipt-text');};
actions['wallet-history']=()=>{const data=overlay.querySelector('#wallet-history-data')?.content.querySelector('.wallet-activity-body')?.innerHTML||'<p>No activity yet.</p>';showPayment({stage:'wallet-history',title:'Payment history',description:'',art:'',primary:'Done',secondary:'',next:d=>d.close()});overlay.querySelector('.payment-heading').insertAdjacentHTML('afterend',`<div class="wallet-history-list">${data}</div>`);applyLanguage();};
stateScenes['live-viewer-active']={title:'Live room',buttons:[]};
const renderBeforeReview=renderDesignState;
renderDesignState=function(id){if(id==='live-viewer-active'){designState=id;state.page='camp';viewerComments=[];return renderLiveViewer(5,true);}const rendered=renderBeforeReview(id);if(id==='wallet-activity')actions['wallet-history']();return rendered;};

root.addEventListener('click',e=>{const b=e.target.closest('[data-live-comment]');if(!b)return;const index=Number(b.dataset.liveComment),m=viewerRenderedComments[index];if(!m)return;if(m.mine){showPayment({stage:'delete-viewer-comment',title:'Delete comment?',description:'Remove your comment from this session.',art:'',primary:'Delete',next:d=>{viewerComments.splice(viewerComments.indexOf(m),1);d.close();renderLiveViewer(livePhoto,true);}});return;}setSafetyContext('Live comment','fixture-live-comment:'+index,m.name,m.name+'’s comment',m.text);pendingView=snapshotView();safetyMenu();});

// Existing destructive actions share a compact dialog and acknowledge local persistence.
function localChangeDialog({stage,title,description='',primary,apply,done}){
 pendingView=null;
 showPayment({stage,title,description,art:'',primary,next:async d=>{
  if(d.dataset.saving==='true')return;d.dataset.saving='true';const before=JSON.parse(JSON.stringify(state)),buttons=[...d.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
  try{apply();await persistSafety();d.close();done();}
  catch{state=before;d.querySelector('#dm-payment-note').textContent='Could not save. Nothing changed. Try again.';applyLanguage();}
  finally{delete d.dataset.saving;buttons.forEach(b=>b.disabled=false);}
 }});applyLanguage();
}
function preserveCancelledLetters(name){
 const cancelled=(state.sent||[]).filter(m=>m.carrier!==4&&m.to.split(' · ')[0]===name);
 const saved=[...(state.cancelledLetters||[])];for(const m of cancelled){const id=m.id||crypto.randomUUID();if(!saved.some(x=>x.id===id))saved.push({...m,id,cancelledAt:Date.now()});}
 state.cancelledLetters=saved;state.sent=(state.sent||[]).filter(m=>!cancelled.includes(m));
}
actions['connection-remove']=()=>{const name=selectedConnection;if(connectionStatus(name)!=='connected')return;
 localChangeDialog({stage:'remove-connection',title:'Remove connection?',description:'Pending letters stay in Drafts.',primary:'Remove',apply:()=>{if(connectionStatus(name)!=='connected')throw Error('relationship-changed');preserveCancelledLetters(name);state.connections={...state.connections,[name]:'removed'};state.connectionNotes={...state.connectionNotes};delete state.connectionNotes[name];state.connectionMeta={...state.connectionMeta,[name]:{...state.connectionMeta?.[name],closedBy:'self',updatedAt:Date.now(),retryAt:Date.now()+86400000}};},done:()=>{resetViewHistory();requestList();}});
};
confirmBlock=function(){if(!safetyContext||!canBlockContext())return;const name=safetyContext.author;
 localChangeDialog({stage:'block-person',title:'Block '+name+'?',description:'Hide their content. Pending letters stay in Drafts.',primary:'Block',apply:()=>applyBlock(name),done:()=>{render();toast('Person blocked.');}});
};actions['block-confirm']=confirmBlock;
unblockConfirm=async function(name){if(overlay.dataset.inlineSaving==='true')return;const before=JSON.parse(JSON.stringify(state)),controls=[...overlay.querySelectorAll('button')];overlay.dataset.inlineSaving='true';controls.forEach(b=>b.disabled=true);try{safetyState().blocked=safetyState().blocked.filter(p=>p.id!==personId(name));await persistSafety();blockedPeople();toast('Unblocked.');}catch{state=before;toast('Could not update. Try again.');}finally{delete overlay.dataset.inlineSaving;controls.forEach(b=>b.disabled=false);}};
actions['post-delete']=()=>{const id=selectedMoment?.id;if(!(state.posts||[]).some(m=>m.id===id))return;localChangeDialog({stage:'delete-moment',title:'Delete moment?',primary:'Delete',apply:()=>{state.posts=state.posts.filter(m=>m.id!==id);state.kept=(state.kept||[]).filter(x=>x!==id);},done:()=>{resetViewHistory();render();toast('Moment deleted.');}});};
confirmDraftDelete=function(key){const d=key==='recovered'?state.recoveredDraft:messageDrafts()[key];if(!d)return;localChangeDialog({stage:'delete-draft',title:'Delete draft?',primary:'Delete',apply:()=>{if(key==='recovered')delete state.recoveredDraft;else{const draft=messageDrafts()[key];if(draft?.carrier===4&&state.bottlePhotoDrafts)delete state.bottlePhotoDrafts[draft.target];if(state.slowMediaDrafts)delete state.slowMediaDrafts[key];if(state.stationeryDrafts)delete state.stationeryDrafts[key];delete messageDrafts()[key];}},done:()=>draftList()});};
for(const key of ['connection-remove','post-delete','block-confirm'])forwardActions.delete(key);
const draftListBeforeRetention=draftList;
draftList=function(){draftListBeforeRetention();const saved=state.cancelledLetters||[];if(!saved.length)return;overlay.querySelector('.safety-empty')?.remove();overlay.insertAdjacentHTML('beforeend',saved.map(m=>`<div class="draft-row"><button class="draft-open" data-saved-letter="${esc(m.id)}">${mascot(m.carrier,44)}<span><b data-no-i18n>${esc(m.to.split(' · ')[0])}</b><small data-no-i18n>${esc(m.text||(m.photo?'Photo attached':'Emoji attached'))}</small></span>${ico('chevron-right')}</button><button class="iconbtn" data-delete-saved-letter="${esc(m.id)}" aria-label="Delete saved draft">${ico('trash-2')}</button></div>`).join(''));applyLanguage();};actions.draft=draftList;
function savedLetterDetail(id){const m=state.cancelledLetters?.find(x=>x.id===id);if(!m)return draftList();pendingView=snapshotView();const model={...m,photo:photos[m.photo]||''};sheet('Saved draft',`<div class="saved-draft-detail"><div class="paid-letter-heading"><h2 data-no-i18n>${esc(m.to.split(' · ')[0])}</h2></div><div class="received-card-stage">${paidMessageCard(model,false)}</div>${(m.carrier===4||connectionStatus(m.to.split(' · ')[0])==='connected')?`<button class="primary spaced" data-resume-saved-letter="${esc(id)}">Continue writing</button>`:'<p class="form-hint">Connection inactive. Your draft is kept.</p>'}<p id="dm-saved-draft-error" class="error" role="alert"></p></div>`);const tools=overlay.querySelector('.paid-read-tools');if(tools)overlay.querySelector('.paid-letter-heading').append(tools);}
root.addEventListener('click',async e=>{const b=e.target.closest('[data-saved-letter],[data-delete-saved-letter],[data-resume-saved-letter]');if(!b)return;
 if(b.dataset.savedLetter)return savedLetterDetail(b.dataset.savedLetter);
 const id=b.dataset.deleteSavedLetter||b.dataset.resumeSavedLetter,m=state.cancelledLetters?.find(x=>x.id===id);if(!m)return;
 if(b.dataset.deleteSavedLetter)return localChangeDialog({stage:'delete-draft',title:'Delete draft?',primary:'Delete',apply:()=>{state.cancelledLetters=state.cancelledLetters.filter(x=>x.id!==id);},done:()=>draftList()});
 if(m.carrier!==4&&connectionStatus(m.to.split(' · ')[0])!=='connected')return;
 const key=draftKey(m.to,m.carrier===4),err=overlay.querySelector('#dm-saved-draft-error');if(messageDrafts()[key]){err.textContent='A newer draft exists. Finish or delete it first.';applyLanguage();return;}
 const before=JSON.parse(JSON.stringify(state));b.disabled=true;try{state.messageDrafts={...state.messageDrafts,[key]:{text:m.text,target:m.to,carrier:m.carrier,hasPhoto:!!m.photo,hasSticker:!!m.sticker,updatedAt:Date.now()}};state.slowMediaDrafts={...state.slowMediaDrafts,[key]:{photo:m.photo,sticker:m.sticker}};state.stationeryDrafts={...state.stationeryDrafts,[key]:m.paper||'classic'};state.cancelledLetters=state.cancelledLetters.filter(x=>x.id!==id);if(m.carrier===4)state.bottlePhotoDrafts={...state.bottlePhotoDrafts,[m.to]:m.photo};await persistSafety();openDraft(key);}catch{state=before;err.textContent='Could not save. Your draft is kept. Try again.';applyLanguage();}finally{b.disabled=false;}
});

// Keep one metadata row with the only flip control, rather than a separate toolbar.
const sheetBeforeMetadata=sheet;
sheet=function(...args){sheetBeforeMetadata(...args);const heading=overlay.querySelector('.paid-letter-heading');if(!heading)return;const title=heading.querySelector('h2'),match=title?.textContent.match(/^To (.+)$/);if(!match)return;const name=match[1],tools=overlay.querySelector('.paid-read-tools');heading.classList.add('letter-metadata');heading.insertAdjacentHTML('afterbegin',personAvatar(name,photos[contactPerson(name).photo]||''));if(tools)heading.append(tools);};
let liveSwipeStart=null,liveSwitchAt=0;
function switchViewer(direction){if(Date.now()-liveSwitchAt<400||!overlay.querySelector('.live-viewer'))return;const available=[5,7].filter(n=>!isBlocked(n===7?'Luna':'June')&&!isHiddenContent('room:video:'+(n===7?'Luna':'June')));if(available.length<2)return;liveSwitchAt=Date.now();const i=available.indexOf(livePhoto);viewerComments=[];renderLiveViewer(available[(i+direction+available.length)%available.length],viewerFixture);}
const liveGestureExcluded='button,input,textarea,a,.viewer-comments';
root.addEventListener('pointerdown',e=>{liveSwipeStart=null;if(!e.isPrimary||e.button!==0||!e.target.closest('.live-viewer')||e.target.closest(liveGestureExcluded))return;liveSwipeStart={id:e.pointerId,x:e.clientX,y:e.clientY};e.target.setPointerCapture?.(e.pointerId);});
root.addEventListener('pointerup',e=>{const start=liveSwipeStart;liveSwipeStart=null;if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dy)>=64&&Math.abs(dy)>Math.abs(dx)*1.3)switchViewer(dy<0?1:-1);});
root.addEventListener('pointercancel',()=>liveSwipeStart=null);
root.addEventListener('wheel',e=>{if(!e.target.closest('.live-viewer')||e.target.closest(liveGestureExcluded)||Math.abs(e.deltaY)<60||Math.abs(e.deltaY)<Math.abs(e.deltaX))return;e.preventDefault();switchViewer(e.deltaY>0?1:-1);},{passive:false});
root.addEventListener('keydown',e=>{if(!overlay.querySelector('.live-viewer')||e.target.closest(liveGestureExcluded)||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();switchViewer(e.key==='ArrowDown'?1:-1);});

// Saved categories are filtered in place, never a shortcut to an unrelated tab.
let savedSection='moments',savedChangeBusy=false;
function savedView(section=savedSection){
 savedSection=section;const moments=[...allMoments,...(state.posts||[])].filter(m=>(state.kept||[]).includes(m.id)&&(m.mine||(!isBlocked(m.name)&&!isHiddenContent('moment:'+m.id))));
 const letter=state.saved&&!isBlocked('June')&&!isHiddenContent('letter:june:postcard');
 const empty=`<div class="saved-empty">${section==='letters'?`<img src="${commerceAssets.emptyMailbox}" alt="">`:mascot(2,112)}<h2>${section==='letters'?'No saved letters':'No saved moments'}</h2></div>`;
 const rows=section==='letters'?(letter?`<div class="saved-item"><button class="saved-item-open" data-a="read"><img src="${photos[5]}" alt=""><span><b data-no-i18n>June</b><small>A little sunshine for you.</small></span></button><button class="iconbtn" data-unsave-item="letter" aria-label="Unsave letter">${ico('bookmark')}</button></div>`:empty):(moments.length?moments.map(m=>`<div class="saved-item"><button class="saved-item-open" data-moment="${m.id}"><img src="${photos[m.photo]}" alt=""><span><b data-no-i18n>${esc(m.name)}</b><small data-no-i18n dir="auto">${esc(m.title)}</small></span></button><button class="iconbtn" data-unsave-item="${m.id}" aria-label="Unsave moment">${ico('bookmark')}</button></div>`).join(''):empty);
 sheet('Saved',`<div class="saved-view"><div class="tabs saved-tabs" role="tablist" aria-label="Saved categories">${[['moments','Moments'],['letters','Letters']].map(([id,label])=>`<button type="button" role="tab" data-saved-section="${id}" aria-selected="${section===id}" class="${section===id?'active':''}">${label}</button>`).join('')}</div><div class="saved-items" role="tabpanel">${rows}</div><p id="dm-saved-error" class="error" role="alert"></p></div>`);applyLanguage();
}
actions.saved=()=>savedView('moments');actions['saved-moments']=()=>savedView('moments');actions['saved-letters']=()=>savedView('letters');
root.addEventListener('click',async e=>{const tab=e.target.closest('[data-saved-section]');if(tab){if(!savedChangeBusy){pendingView=null;savedView(tab.dataset.savedSection);}return;}const button=e.target.closest('[data-unsave-item]');if(!button||savedChangeBusy)return;const oldKept=state.kept,oldSaved=state.saved;const controls=[...overlay.querySelectorAll('button')];savedChangeBusy=true;controls.forEach(b=>b.disabled=true);if(button.dataset.unsaveItem==='letter')state.saved=false;else state.kept=(state.kept||[]).filter(id=>id!==Number(button.dataset.unsaveItem));try{await persistSafety();savedView();}catch{state.kept=oldKept;state.saved=oldSaved;overlay.querySelector('#dm-saved-error').textContent='Could not update. Try again.';applyLanguage();}finally{savedChangeBusy=false;controls.forEach(b=>b.disabled=false);}});

// Approved pen pals are explicit in isolated design examples, never implied for ordinary users.
root.addEventListener('doemet:pen-pal-example',e=>{if(e.detail==='June')state.connections={...state.connections,June:'connected'};});

// Routine feedback stays with the current task; only consequential decisions interrupt it.

// Inline tasks share their parent view; opening them never adds a second back step.
for(const action of ['rules','request-intro','connection-info','language','host-preview','about','voice-motion'])forwardActions.delete(action);
actions['request-edit-cancel']=()=>{const footer=overlay.querySelector('.request-footer');footer?.querySelector('.request-inline-editor')?.remove();const open=footer?.querySelector('[data-a="request-intro"]');if(open){const pair=open.closest('.profile-contact-actions');if(pair)pair.hidden=false;open.hidden=false;open.focus();}const err=footer?.querySelector('#dm-request-error');if(err)err.textContent='';};
const beforeInlinePause=actions['voice-motion'];actions['voice-motion']=()=>{if(overlay.querySelector('.voice-plaza')){state.voiceFlowPaused=!state.voiceFlowPaused;save();renderVoiceMessages();const button=overlay.querySelector('.plaza-motion');button?.setAttribute('aria-pressed',String(!!state.voiceFlowPaused));button?.setAttribute('aria-label',state.voiceFlowPaused?'Resume messages':'Pause messages');if(button)button.innerHTML=ico(state.voiceFlowPaused?'play':'pause');applyLanguage();}else beforeInlinePause();};

actions['find-pen-pals']=()=>{state.page='home';state.feed='For you';render();save();};

for(const action of ['safety','profile-safety','moment-safety','bottle-report','email-help'])forwardActions.delete(action);
root.addEventListener('click',e=>{if(e.target.closest('#dm-safety-menu [data-a]'))overlay.querySelector('#dm-payment[data-stage="safety-options"]')?.remove();},true);



// Policies and read acknowledgements are shared across all sign-in entry points.
const policyDocuments={"version": "2026-12-02.2", "terms": {"title": "Terms of service", "blocks": [{"kind": "p", "text": "Doemet is for adults aged 18 and over. Respect other people’s privacy. Harassment, sexual exploitation, threats, scams and illegal content are not permitted. Do not share another person’s private information."}, {"kind": "p", "text": "Blocking and reporting are free. Conversations begin by mutual choice. Live rooms require active moderation."}]}, "privacy": {"title": "Privacy policy", "blocks": [{"kind": "p", "text": "Your profile, drafts, posts, saved content, reports, settings and agreement choices are stored in this browser."}, {"kind": "h3", "text": "When you email us"}, {"kind": "p", "text": "Your email provider sends your chosen report, email address and message to doemet@gmail.com. Review the draft before sending. Do not include unnecessary personal information."}, {"kind": "h3", "text": "Your choices"}, {"kind": "p", "text": "Microphone access is requested only when you tap Record. Voice notes and selected photos are saved in this browser until you remove them or clear local data. No camera, contacts or precise location are accessed. Clearing local data removes local records, recordings and selected photos, not emails already sent. Contact support to request handling of emailed data."}]}};
const authPolicySession={terms:false,privacy:false,agreed:false,saving:false};
let policyReadCleanup=()=>{};
function policyMarkup(kind){return policyDocuments[kind].blocks.map(b=>`<${b.kind}>${esc(b.text)}</${b.kind}>`).join('');}
function authCanContinue(){return authPolicySession.terms&&authPolicySession.privacy&&authPolicySession.agreed&&!authPolicySession.saving;}
function authConsentMarkup(){return `<div class="auth-consent-controls"><label class="auth-consent-check" aria-label="I agree to the Terms and have read the Privacy Policy"><input type="checkbox" id="dm-auth-consent" ${authPolicySession.agreed?'checked':''} ${authPolicySession.terms&&authPolicySession.privacy&&!authPolicySession.saving?'':'disabled'} aria-describedby="dm-auth-consent-help"></label><button type="button" class="auth-policy-link" data-a="terms" data-policy-link="terms">Terms</button><span aria-hidden="true">&amp;</span><button type="button" class="auth-policy-link" data-a="privacy" data-policy-link="privacy">Privacy Policy</button><span id="dm-auth-consent-help" class="auth-action-label">Read both documents to enable the checkbox.</span><p id="dm-auth-consent-error" class="error" role="alert"></p></div>`;}
function syncAuthConsent(){const box=overlay.querySelector('#dm-auth-consent');if(!box)return;box.disabled=!(authPolicySession.terms&&authPolicySession.privacy)||authPolicySession.saving;box.checked=authPolicySession.agreed;const trigger=box.closest('.auth-consent-check');trigger.tabIndex=box.disabled&&!authPolicySession.saving?0:-1;if(box.disabled){trigger.setAttribute('role','button');trigger.setAttribute('aria-label','Read Terms and Privacy Policy');}else{trigger.removeAttribute('role');trigger.setAttribute('aria-label','I agree to the Terms and have read the Privacy Policy');}overlay.querySelectorAll('.account-welcome-actions>button').forEach(b=>b.disabled=!authCanContinue());overlay.querySelectorAll('[data-policy-link]').forEach(b=>b.dataset.read=String(authPolicySession[b.dataset.policyLink]));}
function authFocusTarget(){return authCanContinue()?overlay.querySelector('[data-a="account-apple"]'):!authPolicySession.terms?overlay.querySelector('[data-policy-link="terms"]'):!authPolicySession.privacy?overlay.querySelector('[data-policy-link="privacy"]'):overlay.querySelector('#dm-auth-consent');}
function authPolicyDialog(kind){
 if(!policyDocuments[kind]||overlay.querySelector('.auth-legal[open]'))return;pendingView=null;
 const dialog=document.createElement('dialog');dialog.className='auth-legal';dialog.setAttribute('aria-labelledby','dm-auth-policy-title');dialog.style.maxWidth=(root.clientWidth-40)+'px';
 dialog.innerHTML=`<div class="auth-legal-heading"><h2 id="dm-auth-policy-title">${esc(policyDocuments[kind].title)}</h2><button type="button" class="auth-dismiss" aria-label="Close policy">×</button></div><div class="auth-policy-body" data-policy-doc="${kind}" tabindex="0" role="region" aria-label="${esc(policyDocuments[kind].title)}">${policyMarkup(kind)}<a class="safety-link" href="${esc(emailHref('Doemet support','Hello Doemet,\n\n'))}" target="_blank" rel="noopener noreferrer">Contact support</a></div>`;
 overlay.append(dialog);const body=dialog.querySelector('.auth-policy-body');
 const check=()=>{if(dialog.open&&body.clientHeight>0&&body.scrollTop+body.clientHeight>=body.scrollHeight-3){authPolicySession[kind]=true;body.dataset.read='true';syncAuthConsent();}};
 body.addEventListener('scroll',check,{passive:true});const resize=new ResizeObserver(check);resize.observe(body);
 dialog.querySelector('.auth-dismiss').onclick=()=>{check();dialog.close();};dialog.addEventListener('close',()=>{resize.disconnect();dialog.remove();syncAuthConsent();authFocusTarget()?.focus({preventScroll:true});});
 dialog.showModal();applyLanguage();requestAnimationFrame(check);
}
root.addEventListener('click',e=>{
 const trigger=e.target.closest('.auth-consent-check');if(!trigger||authPolicySession.saving||authPolicySession.terms&&authPolicySession.privacy)return;
 e.preventDefault();e.stopImmediatePropagation();authPolicyDialog(!authPolicySession.terms?'terms':'privacy');
},true);
root.addEventListener('keydown',e=>{if(e.target.matches('.auth-consent-check[role="button"]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click();}});
function policyReader(kind){
 if(overlay.querySelector('.account-welcome'))return authPolicyDialog(kind);
 if(!policyDocuments[kind])return;policyReadCleanup();
 sheet(policyDocuments[kind].title,`<div class="community-copy policy-copy" data-policy-doc="${kind}">${policyMarkup(kind)}<a class="primary spaced safety-link" href="${esc(emailHref('Doemet support','Hello Doemet,\n\n'))}" target="_blank" rel="noopener noreferrer">Contact support</a><div class="policy-read-end" aria-hidden="true"></div></div>`);
 overlay.scrollTop=0;const doc=overlay.querySelector('[data-policy-doc]');
 const check=()=>{if(!doc.isConnected||overlay.hidden||overlay.clientHeight<1)return;if(overlay.scrollTop+overlay.clientHeight>=overlay.scrollHeight-3){authPolicySession[kind]=true;doc.dataset.read='true';}};
 overlay.addEventListener('scroll',check,{passive:true});const resize=new ResizeObserver(check);resize.observe(doc);requestAnimationFrame(check);
 policyReadCleanup=()=>{overlay.removeEventListener('scroll',check);resize.disconnect();};
}
actions.terms=()=>policyReader('terms');actions.privacy=()=>policyReader('privacy');
root.addEventListener('change',async e=>{
 if(e.target.id!=='dm-auth-consent')return;
 const checked=e.target.checked;if(!authPolicySession.terms||!authPolicySession.privacy){e.target.checked=false;return;}
 const previous=state.legalConsent;authPolicySession.agreed=checked;authPolicySession.saving=true;syncAuthConsent();const error=overlay.querySelector('#dm-auth-consent-error');if(error)error.textContent='';
 state.legalConsent=checked?{version:policyDocuments.version,termsRead:true,privacyRead:true,acceptedAt:Date.now()}:null;
 try{await persistSafety();}catch{state.legalConsent=previous;authPolicySession.agreed=false;if(error)error.textContent='Could not save your choice. Try again.';}
 finally{authPolicySession.saving=false;syncAuthConsent();applyLanguage();}
});

// Isolated artboard content only. Normal app launch never dispatches this event.
root.addEventListener('doemet:board-content',e=>{
 const empty=e.detail?.empty||'';
 state.signedOutLocal=false;state.profileDetails=null;
 root.dispatchEvent(new CustomEvent('doemet:profile-sample'));
 state.feed='For you';state.exploreIndex=0;
 state.posts=[{id:901,photo:9,name:'River',mine:true,tag:'Nature',title:'A little adventure, a lasting memory.'}];
 state.kept=[7,11];state.saved=true;
 state.connections={June:'connected',Moss:'incoming'};state.connectionMeta={June:{acceptedAt:Date.now()-86400000,peerId:'June'},Moss:{receivedAt:Date.now()-3600000,expiresAt:Date.now()+7*86400000}};
 state.connectionNotes={Moss:'Hi River! We both enjoy nature and books. What is your favourite place to read outdoors?'};
 state.messageDrafts={'person:June':{text:'I found a quiet bookshop today. What have you been reading?',carrier:2,target:'June · pen pal',updatedAt:Date.now()}};
 state.safety={blocked:[{id:personId('Theo'),name:'Theo',at:Date.now()}],hidden:[],drafts:{},reports:[{id:'LOCAL-1',content:{type:'Profile',id:personId('Mia'),author:'Mia',title:'Mia',excerpt:'Profile content',scope:'person'},reason:'spam',details:'This profile contains a repeated promotional link.',createdAt:Date.now()}]};
 if(empty==='mine')state.posts=[];
 if(empty==='saved'){state.kept=[];state.saved=false;}
 if(empty==='drafts'){state.messageDrafts={};state.draft='';state.postDraft='';state.hostDraft={};state.cancelledLetters=[];state.recoveredDraft='';}
 if(empty==='reports')state.safety.reports=[];
 if(empty==='blocked')state.safety.blocked=[];
 if(empty==='profile'){state.bio='';state.profileDetails={interests:[]};state.profileSetupComplete=false;}
 render();
});

root.addEventListener('input',e=>{if(e.target.id==='dm-caption'){rememberPostDraft()}});
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.authorId!==undefined){showMomentAuthor(+b.dataset.authorId)}else if(b.dataset.composeCarrier!==undefined){const fromRoom=overlay.dataset.fromRoom==='true';state.carrier=+b.dataset.composeCarrier;save();compose(fromRoom);if(state.carrier<2)messengerPayment(true)}else if(b.dataset.homeSave!==undefined){toggleHomeSave(b)}else if(b.dataset.feed){state.feed=b.dataset.feed;state.exploreIndex=0;render();save()}else if(b.dataset.moment!==undefined){momentDetail(+b.dataset.moment)}else if(b.dataset.pick!==undefined){selectedPhoto=+b.dataset.pick;root.querySelector('#dm-chosen').src=photos[selectedPhoto];root.querySelectorAll('[data-pick]').forEach(x=>x.classList.toggle('selected',+x.dataset.pick===selectedPhoto));rememberPostDraft()}else if(b.dataset.video!==undefined){videoRoomView(+b.dataset.video)}else if(b.dataset.unhide){state.hiddenAuthors=(state.hiddenAuthors||[]).filter(n=>n!==b.dataset.unhide);save();actions.blocked()}else if(b.dataset.connection){connectionDetail(b.dataset.connection)}else if(b.dataset.page){state.page=b.dataset.page;render();save()}else if(b.dataset.carrier!==undefined){state.carrier=+b.dataset.carrier;render();save()}else if(b.dataset.rule!==undefined){state.carrier=+b.dataset.rule;rules();save()}else if(b.dataset.tab){state.tab=b.dataset.tab;render();save()}else if(b.dataset.sent!==undefined){const i=+b.dataset.sent,m=state.sent[i];sheet(m.carrier===4?'Your public bottle':'Your travelling letter',`<div class="paper">${esc(m.text)}</div>${m.photo&&photos[m.photo]?`<img class="bottle-photo-review spaced" src="${photos[m.photo]}" alt="Your selected photo">`:``}${m.sticker?emojiMarkup(m.sticker):``}<p class="muted small">${m.carrier===4?'Public topic · ':'To '}${esc(m.to)} · Pending</p><button class="secondary spaced" data-cancel="${i}">Cancel journey</button>`)}else if(b.dataset.cancel!==undefined){state.sent.splice(+b.dataset.cancel,1);save();render();toast('Journey cancelled.')}else if(actions[b.dataset.a])actions[b.dataset.a]()});
root.addEventListener('input',e=>{if(e.target.id==='dm-message'){state.draft=e.target.value;rememberMessageDraft();root.querySelector('#dm-count').textContent=e.target.value.length;root.querySelector('#dm-error').textContent='';save()}});
window.addEventListener('openai:set_globals',e=>{const s=e.detail?.globals?.widgetState?.privateContent;if(s&&JSON.stringify(s)!==JSON.stringify(state)){state={...state,...s};render()}});
render();
if(globalThis.Tweak){const style={accent:'#f5dfa3',radius:22};const tweak=new Tweak({container:root,onChange:()=>{root.style.setProperty('--gold',style.accent);root.style.setProperty('--radius',style.radius+'px')}});tweak.addColorPicker(style,'accent',{label:'Warm accent'});}
})();
