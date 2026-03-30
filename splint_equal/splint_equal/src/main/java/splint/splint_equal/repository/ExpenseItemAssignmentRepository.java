package splint.splint_equal.repository;

import splint.splint_equal.entity.ExpenseItemAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ExpenseItemAssignmentRepository extends JpaRepository<ExpenseItemAssignment, Long> {
}

