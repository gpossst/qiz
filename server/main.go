package main

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"os"
	"strings"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"github.com/invopop/jsonschema"
	"github.com/openai/openai-go/v2"
	"github.com/openai/openai-go/v2/option"
)

func main() {
	router := gin.Default()
	router.Use(cors.Default())
	router.GET("/api/generate", generate_from_URL_request)
	router.Run(":8080")
}

func generate_from_URL_request(c *gin.Context) {
	url := c.Query("url")
	text := get_wikipedia_text(url)
	quiz := generate_quiz(text)
	c.JSON(http.StatusOK, quiz)
}

type responseType struct {
	Batchcomplete string `json:"batchcomplete"`
	Query struct {
		Pages map[string]struct {
			Extract string `json:"extract"`
			Pageid int `json:"pageid"`
			Title string `json:"title"`
			Thumbnail struct {
				Source string `json:"source"`
				Width int `json:"width"`
				Height int `json:"height"`
			} `json:"thumbnail"`
		} `json:"pages"`
	} `json:"query"`
}

func get_wikipedia_text(query string) string {
	cleaned_query, _ := strings.CutPrefix(query, "https://en.wikipedia.org/wiki/")

	response, err := http.Get("https://en.wikipedia.org/w/api.php?format=json&action=query&prop=extracts&exlimit=max&explaintext&titles=" + cleaned_query)
	if err != nil {
		return ""
	}
	defer response.Body.Close()

	body, err := io.ReadAll(response.Body)
	if err != nil {
		return ""
	}

	var responseData responseType
	if err := json.Unmarshal(body, &responseData); err != nil {
		return ""
	}

	// Since pages is a map with dynamic keys, we need to iterate through it
	// There's usually only one page, so we can get the first one
	for _, page := range responseData.Query.Pages {
		return page.Title + "\n\n" + page.Extract
	}

	return ""
}

type Quiz struct {
	Questions []Question `json:"questions" jsonschema_description:"The questions to be asked"`
}

type QuestionOption struct {
	Text string `json:"text" jsonschema_description:"The text of the option"`
	IsCorrect bool `json:"isCorrect" jsonschema_description:"Whether the option is correct"`
}

type Question struct {
	Question string `json:"question" jsonschema_description:"The question to be asked. It should be multiple choice, unique, and not too long."`
	Options []QuestionOption `json:"options" jsonschema_description:"The options to be chosen from. There should be 4 options."`
}

func GenerateSchema[T any]() interface{} {
	// Structured Outputs uses a subset of JSON schema
	// These flags are necessary to comply with the subset
	reflector := jsonschema.Reflector{
		AllowAdditionalProperties: false,
		DoNotReference:            true,
	}
	var v T
	schema := reflector.Reflect(v)
	return schema
}

func generate_quiz(text string) Quiz {
	var schema = GenerateSchema[Quiz]()

	prompt := "Generate a quiz based on this text. It's a Wikipedia article. The quiz should be thurough, but not too long. Ask both over-arching and specific questions. There should be only one correct answer per question and each question should be unique. DO NOT refer to the given article in the quiz (e.g. 'As noted in the article...')"

    schemaParam := openai.ResponseFormatJSONSchemaJSONSchemaParam{
		Name:        "quiz",
		Description: openai.String("A quiz based on the text, which is provided by Wikipedia"),
		Schema:      schema,
		Strict:      openai.Bool(true),
	}

	client := openai.NewClient(
		option.WithAPIKey(os.Getenv("OPENAI_API_KEY")), // Get API key from environment variable
	)
	chatCompletion, err := client.Chat.Completions.New(context.TODO(), openai.ChatCompletionNewParams{
		Messages: []openai.ChatCompletionMessageParamUnion{
			openai.UserMessage(prompt),
			openai.UserMessage(text),
		},
		Model: openai.ChatModelGPT5Mini,
		ReasoningEffort: openai.ReasoningEffortLow,
		ResponseFormat: openai.ChatCompletionNewParamsResponseFormatUnion{
			OfJSONSchema: &openai.ResponseFormatJSONSchemaParam{
				JSONSchema: schemaParam,
			},
		},
	})

	if err != nil {
		panic(err.Error())
	}
	println(chatCompletion.Choices[0].Message.Content)

	var quiz Quiz
	err = json.Unmarshal([]byte(chatCompletion.Choices[0].Message.Content), &quiz)
	if err != nil {
		panic(err.Error())
	}

	return quiz
}