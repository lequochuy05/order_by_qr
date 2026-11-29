package com.qros.modules.order.state;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.qros.modules.order.model.Order;
import com.qros.modules.order.model.enums.OrderStatus;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import org.junit.jupiter.api.Test;

class OrderStateMachineEnforcementTest {

    @Test
    void noProductionClassOutsideOrderStateMayCallOrderSetStatusDirectly() {
        JavaClasses classes = new ClassFileImporter()
                .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
                .importPackages("com.qros");

        noClasses()
                .that()
                .resideOutsideOfPackages("..modules.order.state..", "..modules.order.model..")
                .should()
                .callMethod(Order.class, "setStatus", OrderStatus.class)
                .because("All Order status mutations must go through OrderStateFactory and OrderState handlers")
                .check(classes);
    }

    @Test
    void defaultInstanceValidatesAndTransitionsThroughStateHandlers() {
        OrderStateFactory factory = OrderStateFactory.defaultInstance();
        Order order = Order.builder().status(OrderStatus.PENDING).build();

        factory.transition(order, OrderStatus.SERVING);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.SERVING);

        factory.transition(order, OrderStatus.CANCELLED);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.CANCELLED);

        assertThatThrownBy(() -> factory.transition(order, OrderStatus.SERVING))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Cannot transition from CANCELLED to SERVING");
    }
}
