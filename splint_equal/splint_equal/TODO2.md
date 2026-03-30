# TODO: Fix Expense Splitting Logic

## Information Gathered
- Backend (ExpenseService): Equal split correct (total/n), Dutch sum assigned items. BigDecimal good.
- Frontend (script.js): API calls work but loadFriends/items/summary empty → no UI update.
- UI (dashboard.html): Ready with lists, toggle, selects.
- Issue: Client-side state missing for real-time calc/display.

## Plan
1. [x] Implement client-side state (users[], items[], assignments{}, total, mode)
2. [x] Replace placeholder loadFriends/Items/Summary with UI population + calc
3. [x] Add real-time update on total/mode/user/item/assign changes
4. [ ] Update backend to return full data (friends/items/summary API)
5. [ ] Test

**Progress: Client-side complete with script-complete.js linked to dashboard.html. Backend APIs needed for /friends /items /summary**

## Dependent Files
- src/main/resources/static/script.js (main)
- src/main/resources/static/dashboard.html (add displays)
- src/main/java/splint/splint_equal/service/ExpenseService.java (add GET summary)
- src/main/java/splint/splint_equal/controller/ExpenseController.java (add /expenses/{id}/summary)

Approve plan before edits?

