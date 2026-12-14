package com.fullstack.notifications;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class NotificationsApplicationTests {

	@Test
	void applicationClass_isAvailableWithoutStartingSpringContext() {
		// Arrange
		Class<?> applicationClass = NotificationsApplication.class;

		// Act
		String simpleName = applicationClass.getSimpleName();

		// Assert
		assertEquals("NotificationsApplication", simpleName);
	}

}
