"""
TaxEase Chatbot Demo — Interactive demonstration of the chatbot capabilities.

Run this script to have an interactive conversation with the chatbot.
"""

import asyncio
import sys

from logic.chatbot import TaxEaseChatbot


async def demo_conversation():
    """Run an interactive demo conversation."""
    chatbot = TaxEaseChatbot()

    print("=" * 70)
    print("  TaxEase Intelligent Chatbot - Interactive Demo")
    print("=" * 70)
    print("\nWelcome! I'm your South African tax assistant.")
    print("I can help with:")
    print("  • Income tax (PIT) calculations")
    print("  • VAT calculations")
    print("  • Capital gains tax (CGT)")
    print("  • Transfer duty")
    print("  • Corporate tax")
    print("  • SARS procedures and deadlines")
    print("\nI'll ask follow-up questions if I need more information.")
    print("Type 'quit' or 'exit' to end the conversation.")
    print("Type 'reset' to start a new conversation.")
    print("=" * 70)

    user_id = "demo-user"
    session_id = "demo-session"
    message_count = 0

    while True:
        # Get user input
        print("\n" + "-" * 70)
        try:
            user_message = input("\nYou: ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\n\nGoodbye! 👋")
            break

        if not user_message:
            continue

        # Check for exit commands
        if user_message.lower() in ["quit", "exit", "bye"]:
            print("\nGoodbye! Thanks for using TaxEase! 👋")
            break

        # Check for reset command
        if user_message.lower() == "reset":
            await chatbot.reset_conversation(session_id)
            print("\n✓ Conversation reset. Starting fresh!")
            message_count = 0
            continue

        # Check for status command
        if user_message.lower() == "status":
            status = chatbot.get_conversation_status(session_id)
            print("\n📊 Conversation Status:")
            print(f"  • State: {status.get('state', 'N/A')}")
            print(f"  • Intent: {status.get('intent', 'N/A')}")
            print(f"  • Messages: {status.get('message_count', 0)}")
            print(f"  • Waiting for answer: {status.get('waiting_for_answer', False)}")
            continue

        # Send message to chatbot
        message_count += 1
        print("\nTaxEase: ", end="", flush=True)

        try:
            response = await chatbot.chat(
                user_id=user_id,
                session_id=session_id,
                message=user_message,
            )

            # Print response
            print(response.text)

            # Print sources if available
            if response.sources:
                print("\n📚 Sources:", ", ".join(response.sources))

            # Print suggested follow-ups
            if response.chips:
                print("\n💡 You could also ask:")
                for chip in response.chips:
                    print(f"   {chip}")

        except Exception as exc:
            print(f"\n⚠️ Error: {exc}")
            print("Let's try again!")


async def demo_predefined_scenarios():
    """Run predefined demo scenarios to showcase capabilities."""
    chatbot = TaxEaseChatbot()

    print("=" * 70)
    print("  TaxEase Chatbot - Predefined Scenarios Demo")
    print("=" * 70)

    scenarios = [
        {
            "name": "Complete Information PIT",
            "messages": [
                "Calculate tax on R600,000 income, I'm 45 years old"
            ],
        },
        {
            "name": "Multi-turn PIT Conversation",
            "messages": [
                "I want to calculate my income tax",
                "R500,000 per year",
                "I'm 38 years old",
            ],
        },
        {
            "name": "VAT Calculation",
            "messages": [
                "Add VAT to R10,000",
            ],
        },
        {
            "name": "Multi-turn VAT",
            "messages": [
                "Help me with VAT",
                "R25,000",
            ],
        },
        {
            "name": "Capital Gains Tax",
            "messages": [
                "CGT on R500,000 capital gain",
            ],
        },
        {
            "name": "Transfer Duty",
            "messages": [
                "I'm buying a house worth R2,500,000",
            ],
        },
        {
            "name": "FAQ Query",
            "messages": [
                "When is the filing deadline?",
            ],
        },
        {
            "name": "Source Code Lookup",
            "messages": [
                "What is source code 3601?",
            ],
        },
    ]

    for i, scenario in enumerate(scenarios, 1):
        print(f"\n\n{'=' * 70}")
        print(f"Scenario {i}: {scenario['name']}")
        print("=" * 70)

        session_id = f"demo-scenario-{i}"

        for msg_num, message in enumerate(scenario["messages"], 1):
            print(f"\n[Turn {msg_num}]")
            print(f"User: {message}")
            print("\nTaxEase: ", end="", flush=True)

            response = await chatbot.chat(
                user_id=f"demo-user-{i}",
                session_id=session_id,
                message=message,
            )

            # Print response (truncate if too long)
            response_text = response.text
            if len(response_text) > 300:
                response_text = response_text[:300] + "..."

            print(response_text)

            if response.sources:
                print(f"\n📚 Sources: {', '.join(response.sources)}")

            # Small delay for readability
            await asyncio.sleep(0.5)

    print("\n\n" + "=" * 70)
    print("Demo completed!")
    print("=" * 70)


async def main():
    """Main entry point."""
    if len(sys.argv) > 1 and sys.argv[1] == "--scenarios":
        await demo_predefined_scenarios()
    else:
        await demo_conversation()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n\nInterrupted. Goodbye! 👋")
        sys.exit(0)
