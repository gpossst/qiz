# AI Quiz Server

A Go server that generates quizzes from Wikipedia articles using OpenAI's API.

## Setup

1. Install Go dependencies:
   ```bash
   go mod tidy
   ```

2. Set up environment variables:
   ```bash
   # Copy the example file
   cp .env.example .env
   
   # Edit .env and add your OpenAI API key
   OPENAI_API_KEY=your_actual_api_key_here
   ```

3. Run the server:
   ```bash
   go run main.go
   ```

The server will start on port 8080.

## API Endpoints

- `GET /api/generate?url=<wikipedia_url>` - Generate a quiz from a Wikipedia article

## Environment Variables

- `OPENAI_API_KEY` - Your OpenAI API key (required)
