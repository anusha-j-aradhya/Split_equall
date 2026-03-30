package splint.splint_equal.service;

import splint.splint_equal.entity.*;
import splint.splint_equal.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class ExpenseService {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private FriendRepository friendRepository;

    @Autowired
    private ItemRepository itemRepository;

    @Autowired
    private ExpenseItemAssignmentRepository assignmentRepository;

    public Expense createExpense(String sessionId, BigDecimal totalAmount, String mode) {
        Expense expense = new Expense();
        expense.setSessionId(sessionId);
        expense.setTotalAmount(totalAmount);
        expense.setMode(mode);
        return expenseRepository.save(expense);
    }

    public Expense addFriend(Long expenseId, String name) {
        Expense expense = expenseRepository.findById(expenseId).orElseThrow();
        Friend friend = new Friend();
        friend.setExpense(expense);
        friend.setName(name);
        friend.setPaid(false);
        friend.setAmount(BigDecimal.ZERO);
        friendRepository.save(friend);
        return expense;
    }

    public Expense addItem(Long expenseId, String name, BigDecimal price) {
        Expense expense = expenseRepository.findById(expenseId).orElseThrow();
        Item item = new Item();
        item.setExpense(expense);
        item.setName(name);
        item.setPrice(price);
        itemRepository.save(item);
        return expense;
    }

    public Expense assignItemToFriend(Long expenseId, Long friendId, Long itemId) {
        Expense expense = expenseRepository.findById(expenseId).orElseThrow();
        Friend friend = friendRepository.findById(friendId).orElseThrow();
        Item item = itemRepository.findById(itemId).orElseThrow();

        ExpenseItemAssignment assignment = new ExpenseItemAssignment();
        assignment.setExpense(expense);
        assignment.setFriend(friend);
        assignment.setItem(item);
        assignmentRepository.save(assignment);

        // Update friend amount
        BigDecimal newAmount = friend.getAmount().add(item.getPrice());
        friend.setAmount(newAmount);
        friendRepository.save(friend);

        return expense;
    }

    public Expense recalculateSplit(Long expenseId) {
        Expense expense = expenseRepository.findById(expenseId).orElseThrow();
        List<Friend> friends = friendRepository.findByExpenseId(expenseId);

        if ("EQUAL".equals(expense.getMode())) {
            BigDecimal perPerson = expense.getTotalAmount().divide(BigDecimal.valueOf(friends.size()), 2, RoundingMode.HALF_UP);
            for (Friend f : friends) {
                f.setAmount(perPerson);
                friendRepository.save(f);
            }
        } else { // DUTCH - already assigned via items
            // Total should match expense.totalAmount
        }

        return expense;
    }

    public Expense togglePaid(Long friendId) {
        Friend friend = friendRepository.findById(friendId).orElseThrow();
        friend.setPaid(!friend.isPaid());
        friendRepository.save(friend);
        return friend.getExpense();
    }

    public List<Expense> getExpenses(String sessionId) {
        return expenseRepository.findBySessionId(sessionId);
    }

    public String generateSessionId() {
        return UUID.randomUUID().toString();
    }

    public List<Friend> getFriendsByExpenseId(Long expenseId) {
        return friendRepository.findByExpenseId(expenseId);
    }

    public List<Item> getItemsByExpenseId(Long expenseId) {
        return itemRepository.findByExpenseId(expenseId);
    }

    public Map<String, Object> getSummary(Long expenseId) {
        Expense expense = expenseRepository.findById(expenseId).orElseThrow();
        List<Friend> friends = getFriendsByExpenseId(expenseId);
        List<Item> items = getItemsByExpenseId(expenseId);
        
        Map<String, Object> summary = new HashMap<>();
        summary.put("expense", expense);
        summary.put("friends", friends);
        summary.put("items", items);
        return summary;
    }
}

