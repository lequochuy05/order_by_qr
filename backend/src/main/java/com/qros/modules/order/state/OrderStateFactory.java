package com.qros.modules.order.state;

import com.qros.modules.order.model.Order;
import com.qros.modules.order.model.enums.OrderStatus;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * OrderStateFactory - Manages the initialization and retrieval of OrderState
 * implementations.
 * Centralizes the mapping between OrderStatus enums and their corresponding
 * behavior classes.
 */
@Component
public class OrderStateFactory {

    private final Map<OrderStatus, OrderState> states = new EnumMap<>(OrderStatus.class);

    /**
     * Initializes the factory by mapping each injected OrderState to its status.
     *
     * @param orderStates List of all OrderState implementations managed by Spring
     */
    public OrderStateFactory(List<OrderState> orderStates) {
        for (OrderState state : orderStates) {
            states.put(state.getStatus(), state);
        }
    }

    /**
     * Retrieves the State handler object based on the OrderStatus enum.
     *
     * @param status The target order status
     * @return The corresponding OrderState implementation
     * @throws IllegalArgumentException if no handler is found for the given status
     */
    public OrderState getState(OrderStatus status) {
        OrderState state = states.get(status);
        if (state == null) {
            throw new IllegalArgumentException("State handler not found for status: " + status);
        }
        return state;
    }

    /**
     * Validates that the given current status is allowed to transition into the
     * target status.
     *
     * @param current The order's current status
     * @param target  The desired new status
     * @throws IllegalStateException if the transition is not allowed
     */
    public void validateTransition(OrderStatus current, OrderStatus target) {
        OrderState targetState = getState(target);
        if (!targetState.allowedTransitionsFrom().contains(current)) {
            throw new IllegalStateException("Cannot transition from " + current + " to " + target + ". "
                    + "Allowed source statuses for " + target + ": " + targetState.allowedTransitionsFrom());
        }
    }

    /**
     * Validates and executes the state transition on the given order through the state machine.
     *
     * @param order  The order entity to transition
     * @param target The desired new status
     * @throws IllegalStateException if the transition or target state invariant is violated
     */
    public void transition(Order order, OrderStatus target) {
        validateTransition(order.getStatus(), target);
        getState(target).handleRequest(order);
    }

    /**
     * Creates a default in-memory factory wired with all standard {@link OrderState} handlers,
     * intended for unit tests that construct services without a Spring context.
     */
    public static OrderStateFactory defaultInstance() {
        return new OrderStateFactory(List.of(
                new PendingState(),
                new ServingState(),
                new AwaitingPaymentState(),
                new CompletedState(),
                new CancelledState()));
    }
}
