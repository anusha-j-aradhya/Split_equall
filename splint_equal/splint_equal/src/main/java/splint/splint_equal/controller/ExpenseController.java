package splint.splint_equal.controller;

import splint.splint_equal.entity.Expense;
import splint.splint_equal.entity.Friend;
import splint.splint_equal.entity.Item;
import splint.splint_equal.service.ExpenseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ExpenseController {

    @Autowired
    private ExpenseService expenseService;

    @GetMapping("/session")
    public String generateSession() {
        return expenseService.generateSessionId();
    }

    @PostMapping("/expenses")
    public ResponseEntity<Expense> createExpense(@RequestBody Map<String, Object> body) {
        String sessionId = (String) body.get("sessionId");
        BigDecimal totalAmount = new BigDecimal(body.get("totalAmount").toString());
        String mode = (String) body.get("mode");
        Expense expense = expenseService.createExpense(sessionId, totalAmount, mode);
        return ResponseEntity.ok(expense);
    }

    @PostMapping("/expenses/{expenseId}/friends")
    public ResponseEntity<Expense> addFriend(@PathVariable Long expenseId, @RequestBody Map<String, String> body) {
        String name = body.get("name");
        Expense expense = expenseService.addFriend(expenseId, name);
        return ResponseEntity.ok(expense);
    }

    @PostMapping("/expenses/{expenseId}/items")
    public ResponseEntity<Expense> addItem(@PathVariable Long expenseId, @RequestBody Map<String, Object> body) {
        String name = (String) body.get("name");
        BigDecimal price = new BigDecimal(body.get("price").toString());
        Expense expense = expenseService.addItem(expenseId, name, price);
        return ResponseEntity.ok(expense);
    }

    @PostMapping("/expenses/{expenseId}/assign")
    public ResponseEntity<Expense> assignItem(@PathVariable Long expenseId, @RequestBody Map<String, Long> body) {
        Long friendId = body.get("friendId");
        Long itemId = body.get("itemId");
        Expense expense = expenseService.assignItemToFriend(expenseId, friendId, itemId);
        expenseService.recalculateSplit(expenseId);
        return ResponseEntity.ok(expense);
    }

    @PutMapping("/friends/{friendId}/paid")
    public ResponseEntity<Expense> togglePaid(@PathVariable Long friendId) {
        Expense expense = expenseService.togglePaid(friendId);
        return ResponseEntity.ok(expense);
    }

@GetMapping("/expenses/{expenseId}/friends")
public ResponseEntity<List<Friend>> getFriends(@PathVariable Long expenseId) {
    return ResponseEntity.ok(expenseService.getFriendsByExpenseId(expenseId));
}

@GetMapping("/expenses/{expenseId}/items")
public ResponseEntity<List<Item>> getItems(@PathVariable Long expenseId) {
    return ResponseEntity.ok(expenseService.getItemsByExpenseId(expenseId));
}

@GetMapping("/expenses/{expenseId}/summary")
public ResponseEntity<Map<String, Object>> getSummary(@PathVariable Long expenseId) {
    return ResponseEntity.ok(expenseService.getSummary(expenseId));
}

@GetMapping("/expenses/session/{sessionId}")
public ResponseEntity<List<Expense>> getExpenses(@PathVariable String sessionId) {
    List<Expense> expenses = expenseService.getExpenses(sessionId);
    return ResponseEntity.ok(expenses);
}
}

