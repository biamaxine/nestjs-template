import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { ExceptionsFilter } from './exceptions.filter';

describe('ExceptionsFilter', () => {
  let filter: ExceptionsFilter<any>;

  // Mocks do Express
  const mockResponse = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };

  const mockRequest = {
    method: 'GET',
    url: '/test-url',
  };

  const mockArgumentsHost = {
    switchToHttp: jest.fn().mockReturnThis(),
    getResponse: jest.fn().mockReturnValue(mockResponse),
    getRequest: jest.fn().mockReturnValue(mockRequest),
  } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ExceptionsFilter],
    }).compile();

    filter = module.get<ExceptionsFilter<any>>(ExceptionsFilter);

    // Limpa os mocks antes de cada teste
    jest.clearAllMocks();
    // Silencia os logs durante os testes para não sujar o terminal
    jest.spyOn(Logger, 'error').mockImplementation(() => {});
  });

  it('deve estar definido', () => {
    expect(filter).toBeDefined();
  });

  it('deve tratar corretamente uma HttpException (404)', () => {
    const message = 'Recurso não encontrado';
    const exception = new HttpException(message, HttpStatus.NOT_FOUND);

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.NOT_FOUND);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        statusName: 'Not Found',
        error: 'Not Found Exception',
        message: message,
      }),
    );
  });

  it('deve tratar um erro desconhecido (500)', () => {
    const error = new Error('Erro genérico');

    filter.catch(error, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 500,
        statusName: 'Internal Server Error',
        error: 'Internal Server Error Exception',
        message: 'Erro desconhecido.',
      }),
    );
  });

  it('deve capturar propriedades extras no corpo da resposta', () => {
    const responseBody = {
      message: 'Erro com detalhes',
      keys: ['value1', 'value2'],
    };
    const exception = new HttpException(responseBody, HttpStatus.CONFLICT);

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Erro com detalhes',
        statusCode: 409,
        statusName: 'Conflict',
        error: 'Conflict Exception',
        keys: ['value1', 'value2'],
      }),
    );
  });

  it('deve formatar corretamente o nome do status (statusName)', () => {
    const exception = new HttpException('Forbidden', HttpStatus.FORBIDDEN);

    filter.catch(exception, mockArgumentsHost);

    // Testa se o toPascalCase + toErrorName funcionou
    // HttpStatus[403] é 'FORBIDDEN' -> PascalCase 'Forbidden' -> ErrorName 'Forbidden'
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Forbidden',
        statusCode: 403,
        statusName: 'Forbidden',
        error: 'Forbidden Exception',
      }),
    );
  });

  it('deve tratar mensagens que são arrays de strings (validação)', () => {
    const messages = ['email must be an email', 'password is too short'];
    const exception = new HttpException(
      { message: messages },
      HttpStatus.BAD_REQUEST,
    );

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: messages, // Deve manter o array
      }),
    );
  });

  it('deve registrar o erro no Logger', () => {
    const loggerSpy = jest.spyOn(Logger, 'error');
    const exception = new Error('Erro de Teste');

    filter.catch(exception, mockArgumentsHost);

    expect(loggerSpy).toHaveBeenCalledWith(
      expect.stringContaining('GET /test-url - 500'),
      'ExceptionsFilter',
    );
  });
});
