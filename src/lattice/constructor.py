from sage.all import Matrix, ZZ

class LatticeConstructor:
    @staticmethod
    def construct_hnp_matrix(alphas, us, n, l, m):
        """
        Constructs the (m+2) x (m+2) integer matrix for HNP.
        
        alphas: list of alpha_i parameters
        us: list of shifted target parameters u_i = t_i + B/2
        n: curve order
        l: number of leaked MSB bits
        m: number of signatures
        """
        dim = m + 2
        M = Matrix(ZZ, dim, dim)
        
        scale = 2**l
        
        # Upper m x m block: scale * n on the diagonal
        for i in range(m):
            M[i, i] = scale * n
            
        # Row m: scale * alpha_i, and 1 at index m
        for i in range(m):
            M[m, i] = scale * alphas[i]
        M[m, m] = 1
        
        # Row m+1: scale * u_i, and n at index m+1
        for i in range(m):
            M[m+1, i] = scale * us[i]
        M[m+1, m+1] = n
        
        return M
