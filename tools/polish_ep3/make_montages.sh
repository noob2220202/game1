#!/bin/bash
# Builds docs/polish_ep3/*.jpg (before | after pairs, 3 per image; optional 2편 reference) from work/polish/{before,after}
cd "$(dirname "$0")/../.."
B=work/polish/before/ep3_390x844_ts1; A=work/polish/after/ep3_390x844_ts1; R=work/polish/probe/ep2_390x844_ts1
O=docs/polish_ep3; mkdir -p $O
M="python3 tools/polish_ep3/montage.py"
$M $O/01_easy_home_lock_ring.jpg "쉬운 모드 · 홈 / 잠금 / 착신 화면" $B $A "easy.home:쉬운 홈" "lock.lock:잠금화면" "ring.ring-ring:착신 화면" --ref=$R:phone.home:홈
$M $O/02_easy_phone.jpg "쉬운 모드 · 전화 (키패드 / 최근 기록 / 연락처)" $B $A "easy.phone_pad:키패드" "easy.phone_recent:최근 기록" "easy.phone_contacts:연락처"
$M $O/03_easy_contact_sms_sheet.jpg "쉬운 모드 · 연락처 상세 / 문자 / 선택 시트" $B $A "easy.contact:연락처 상세" "easy.sms:문자" "easy.recent_sheet:선택 시트"
$M $O/04_easy_settings.jpg "쉬운 모드 · 설정 계열" $B $A "easy.search-gate:자동 녹음" "easy.display_easy-display:디스플레이" "easy.display_easy-easy:쉬운 모드"
$M $O/05_easy_apps.jpg "쉬운 모드 안에서 열리는 앱" $B $A "easy.gallery:사진" "easy.moim:모임" "easy.calendar:캘린더"
$M $O/06_callrec.jpg "통화 녹음 · 목록 / 플레이어 / 텍스트 변환" $B $A "std.rec_list:목록" "std.rec_player:플레이어" "std.rec_text:텍스트 변환" --ref=$R:apps2.recorder_item:녹음기
$M $O/07_blocked.jpg "차단 · 번호 차단 / 차단된 통화 / 차단된 메시지" $B $A "std.blocked_calls-menu:번호 차단" "std.blocked_calls:차단된 통화" "std.blocked_msgs:차단된 메시지"
$M $O/08_std_phone.jpg "표준 전화 · 키패드 / 최근 기록 / 연락처" $B $A "std.phone_pad:키패드" "std.phone_recent:최근 기록" "std.phone_contacts:연락처"
$M $O/09_sms_talk.jpg "메시지 · 톡" $B $A "std.sms_list:메시지 목록" "std.sms_thread:메시지 대화" "std.talk_list:톡 목록"
$M $O/10_std_home.jpg "표준 홈 · 홈 / 폴더 / 빠른 설정" $B $A "std.home:홈" "std.folder:폴더" "std.qs:빠른 설정" --ref=$R:phone.qs:빠른 설정
$M $O/11_gallery_calendar.jpg "사진 · 캘린더" $B $A "std.gallery_shared:공유 앨범" "std.viewer-info:사진 ⓘ" "std.calendar:캘린더"
$M $O/12_extra_apps_1.jpg "부가 앱 · 날씨 / 시계 / 내 파일" $B $A "std.weather:날씨" "std.clock:시계" "std.files:내 파일"
$M $O/13_extra_apps_2.jpg "부가 앱 · 인터넷 / 메모 / 메일" $B $A "std.browser:인터넷" "std.memo:메모" "std.mail:메일"
$M $O/14_title_warning_ear.jpg "타이틀 · 경고 · 이어폰 테스트" $B $A "flow.title:타이틀" "flow.warn:경고" "flow.ear-before:이어폰 테스트" --ref=$R:flow.title:타이틀
$M $O/15_pause_cards.jpg "일시정지 · 카드 · 칩" $B $A "std.pause:일시정지" "late.tail-card0:카드" "late.tail-chip-chipopteat:칩"
$M $O/16_ending.jpg "엔딩 · 06:00 / 크레딧 / 확인 카드" $B $A "late.tail-0600:06:00" "late.tail-credits:크레딧" "late.tail-check:확인 카드"
# small phone + big text (only when those captures exist)
B2=work/polish/before/ep3_360x640_ts1; A2=work/polish/after/ep3_360x640_ts1
[ -d $A2 ] && $M $O/17_small_360x640.jpg "360×640 작은 화면 · 홈 / 텍스트 변환 / 차단된 메시지" $B2 $A2 "easy.home:쉬운 홈" "std.rec_text:텍스트 변환" "std.blocked_msgs:차단된 메시지"
B3=work/polish/before/ep3_390x844_ts1.3; A3=work/polish/after/ep3_390x844_ts1.3
[ -f $A3/easy.home.png ] && $M $O/18_text_1.3.jpg "글자 크기 130% · 홈 / 키패드 / 텍스트 변환" $B3 $A3 "easy.home:쉬운 홈" "easy.phone_pad:키패드" "std.rec_text:텍스트 변환"
ls -la $O | awk '{print $5, $9}'
