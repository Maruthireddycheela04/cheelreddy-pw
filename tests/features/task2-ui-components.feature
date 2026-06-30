# TASK 2 — UI Component Handling
# Website: https://the-internet.herokuapp.com
#
# Write your own Gherkin scenarios AND step definitions for this task.
# URLs:
#   Dropdown:        https://the-internet.herokuapp.com/dropdown
#   JS Alerts:       https://the-internet.herokuapp.com/javascript_alerts
#   Dynamic Loading: https://the-internet.herokuapp.com/dynamic_loading/1
#   iFrame:          https://the-internet.herokuapp.com/iframe
#   Windows:         https://the-internet.herokuapp.com/windows

@task2
Feature: UI Component Handling
  As a QE engineer
  I want to interact with dropdowns, alerts, dynamic content, iframes, and multiple windows
  So that I can demonstrate proficiency with complex UI components

  # ─── Scenario 1 ────────────────────────────────────────────────────
  Scenario: Dropdown selection
    Given I am on the dropdown page
    Then the dropdown element is visible
    When I select "Option 1" from the dropdown by text
    Then the selected option should be "Option 1"
    When I select option by value "2"
    Then the selected option should be "Option 2"
    And "Option 1" should not be selected

  # ─── Scenario 2 ────────────────────────────────────────────────────
  Scenario: JavaScript alert handling
    Given I am on the JS alerts page
    When I click the JS Alert button and accept the alert
    Then the result message shows "You successfully clicked an alert"
    When I click the JS Confirm button and dismiss the confirmation
    Then the result message shows "You clicked: Cancel"
    When I click the JS Prompt button and enter "Playwright Assessment"
    Then the result message shows "You entered: Playwright Assessment"

  # ─── Scenario 3 ────────────────────────────────────────────────────
  Scenario: Dynamic loading with hidden element
    Given I am on the dynamic loading page
    Then the loading text "Hello World!" is not visible
    When I click the Start loading button
    And I wait for the loading indicator to finish
    Then the text "Hello World!" is now visible
    And the loading bar is no longer visible

  # ─── Scenario 4 ────────────────────────────────────────────────────
  Scenario: iFrame interaction
    Given I am on the iframe page
    When I clear the iframe editor content
    And I type "Playwright iFrame Assessment" into the iframe editor
    Then the iframe editor contains "Playwright iFrame Assessment"
    And the iframe page heading is visible

  # ─── Scenario 5 ────────────────────────────────────────────────────
  Scenario: Multi-window handling
    Given I am on the windows page
    When I click the link that opens a new tab
    Then the new window URL contains "/windows/new"
    And the new window heading is "New Window"
    When I close the new window
    Then the original window shows "Opening a new window"
