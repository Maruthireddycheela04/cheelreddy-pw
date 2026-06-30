# TASK 3 — End-to-End Shopping Flow (HARD)
# Website: https://www.saucedemo.com
# Credentials: standard_user / secret_sauce
#
# Write your own Gherkin scenarios AND step definitions for this task.
# This is a multi-step purchase journey covering sorting, cart, and checkout.

@task3
Feature: End-to-End Shopping Flow
  As a logged-in SauceDemo user
  I want to browse, sort, manage cart, and complete checkout
  So that I can purchase products successfully

  # ─── Scenario 1 ────────────────────────────────────────────────────
  Scenario: Product sorting verification
    Given I am logged in to SauceDemo as "standard_user"
    Then I should be on the inventory page
    And the default sort order should be "Name (A to Z)"
    When I sort products by "Price (low to high)"
    Then the product prices should be in ascending order
    When I sort products by "Price (high to low)"
    Then the product prices should be in descending order
    And the total number of products should be 6

  # ─── Scenario 2 ────────────────────────────────────────────────────
  Scenario: Cart management
    Given I am logged in to SauceDemo as "standard_user"
    When I add "Sauce Labs Fleece Jacket" to the cart
    Then the cart badge should show "1"
    When I add "Sauce Labs Bike Light" to the cart
    Then the cart badge should show "2"
    When I navigate to the cart page
    Then the cart should contain "Sauce Labs Fleece Jacket"
    And the cart should contain "Sauce Labs Bike Light"
    When I remove "Sauce Labs Bike Light" from the cart
    Then the cart badge should show "1"
    And the cart should not contain "Sauce Labs Bike Light"
    When I click Continue Shopping
    Then I should be on the inventory page
    And the "Sauce Labs Fleece Jacket" button says "Remove"

  # ─── Scenario 3 ────────────────────────────────────────────────────
  Scenario: Checkout with price verification
    Given I am logged in to SauceDemo as "standard_user"
    When I add "Sauce Labs Backpack" to the cart
    And I add "Sauce Labs Fleece Jacket" to the cart
    And I navigate to the cart page
    And I click Checkout
    And I fill in checkout details with first name "John" last name "Doe" zip "10001"
    And I click Continue to overview
    Then the item total should be "$79.98"
    And the tax amount should be greater than "$0.00"
    And the total should equal item total plus tax
    When I click Finish
    Then the confirmation page should show "Thank you for your order!"
    And the dispatch message should be visible
    When I click Back Home
    Then I should be on the inventory page
    And the cart should be empty
