import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ApiService } from './api.service';

describe('ApiService', () => {
  it('should be created and have a configured baseUrl', () => {
    TestBed.configureTestingModule({
      providers: [
        ApiService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    const service = TestBed.inject(ApiService);
    expect(service).toBeTruthy();
    expect(service.baseUrl).toContain('http');
  });
});

